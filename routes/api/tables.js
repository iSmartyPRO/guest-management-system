const express = require('express')
const router = express.Router()
const Table = require('../../models/Table')
const Guest = require('../../models/Guest')
const { validateTableNumber } = require('../../utils/validation')
const { logActivity } = require('../../utils/activityLogger')
const { extractUser } = require('../../middleware/auth')

// Apply middleware to extract user info
router.use(extractUser)

// Get all tables with guest count
router.get('/', async (req, res) => {
  try {
    const tables = await Table.find().sort({ number: 1 })
    
    // Get all guests grouped by table number
    const guestsByTable = await Guest.aggregate([
      {
        $group: {
          _id: '$tableNumber',
          guests: { $push: '$$ROOT' },
          count: { $sum: 1 }
        }
      }
    ])
    
    // Create a map for quick lookup
    const guestsMap = new Map()
    guestsByTable.forEach(item => {
      guestsMap.set(item._id, { guests: item.guests, count: item.count })
    })
    
    // Combine tables with their guests
    const tablesWithGuests = tables.map(table => {
      const tableData = guestsMap.get(table.number) || { guests: [], count: 0 }
      return {
        ...table.toObject(),
        guestCount: tableData.count,
        guests: tableData.guests
      }
    })
    
    res.json(tablesWithGuests)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// Get table by number
router.get('/:number', async (req, res) => {
  try {
    const table = await Table.findOne({ number: req.params.number })
    if (!table) {
      return res.status(404).json({ error: 'Table not found' })
    }
    
    const guests = await Guest.find({ tableNumber: table.number })
    res.json({
      ...table.toObject(),
      guests
    })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// Initialize tables (create 30 tables if they don't exist)
router.post('/init', async (req, res) => {
  try {
    const existingTables = await Table.countDocuments()
    if (existingTables > 0) {
      return res.json({ message: 'Tables already initialized' })
    }
    
    const tables = []
    for (let i = 1; i <= 30; i++) {
      tables.push({ number: i, capacity: 12, status: 'available', description: '' })
    }
    
    await Table.insertMany(tables)
    res.json({ message: '30 tables initialized successfully' })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// Create table
router.post('/', async (req, res) => {
  try {
    const { number, capacity, status, description } = req.body
    
    if (!number) {
      return res.status(400).json({ error: 'Table number is required' })
    }
    
    const tableValidation = validateTableNumber(number)
    if (!tableValidation.valid) {
      return res.status(400).json({ error: tableValidation.error })
    }
    
    const existingTable = await Table.findOne({ number })
    if (existingTable) {
      return res.status(400).json({ error: 'Table with this number already exists' })
    }
    
    const table = new Table({
      number,
      capacity: capacity || 12,
      status: status || 'available',
      description: description || ''
    })
    
    await table.save()
    
    // Log activity
    if (req.user) {
      await logActivity({
        userId: req.user.id,
        username: req.user.username,
        action: 'create_table',
        entityType: 'table',
        entityId: table._id,
        description: `Добавлен стол №${table.number}${table.description ? ` (${table.description})` : ''}`,
        details: { number: table.number, capacity: table.capacity, status: table.status, description: table.description },
        req
      })
    }
    
    res.status(201).json(table)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// Update table
router.put('/:id', async (req, res) => {
  try {
    const { number, capacity, status, description } = req.body
    
    const table = await Table.findById(req.params.id)
    if (!table) {
      return res.status(404).json({ error: 'Table not found' })
    }
    
    // Save old values
    const oldValues = {
      number: table.number,
      capacity: table.capacity,
      status: table.status,
      description: table.description || ''
    }
    
    if (number !== undefined) {
      const tableValidation = validateTableNumber(number)
      if (!tableValidation.valid) {
        return res.status(400).json({ error: tableValidation.error })
      }
      const existingTable = await Table.findOne({ number, _id: { $ne: req.params.id } })
      if (existingTable) {
        return res.status(400).json({ error: 'Table with this number already exists' })
      }
      table.number = number
    }
    if (capacity !== undefined) table.capacity = capacity
    if (status !== undefined) table.status = status
    if (description !== undefined) table.description = description
    
    await table.save()
    
    // Prepare changes description
    const changes = []
    if (number !== undefined && number !== oldValues.number) {
      changes.push(`Номер: ${oldValues.number} → ${number}`)
    }
    if (capacity !== undefined && capacity !== oldValues.capacity) {
      changes.push(`Вместимость: ${oldValues.capacity} → ${capacity}`)
    }
    if (status !== undefined && status !== oldValues.status) {
      changes.push(`Статус: ${oldValues.status} → ${status}`)
    }
    if (description !== undefined && description !== oldValues.description) {
      changes.push(`Описание: "${oldValues.description || '(пусто)'}" → "${description || '(пусто)'}"`)
    }
    
    // Log activity
    if (req.user) {
      await logActivity({
        userId: req.user.id,
        username: req.user.username,
        action: 'update_table',
        entityType: 'table',
        entityId: table._id,
        description: `Отредактирован стол №${table.number}${table.description ? ` (${table.description})` : ''}`,
        details: {
          old: oldValues,
          new: { number: table.number, capacity: table.capacity, status: table.status, description: table.description || '' },
          changes: changes
        },
        req
      })
    }
    
    res.json(table)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// Delete table
router.delete('/:id', async (req, res) => {
  try {
    const table = await Table.findById(req.params.id)
    if (!table) {
      return res.status(404).json({ error: 'Table not found' })
    }
    
    const tableInfo = { number: table.number, description: table.description }
    await Table.findByIdAndDelete(req.params.id)
    
    // Log activity
    if (req.user) {
      await logActivity({
        userId: req.user.id,
        username: req.user.username,
        action: 'delete_table',
        entityType: 'table',
        entityId: req.params.id,
        description: `Удалён стол №${tableInfo.number}${tableInfo.description ? ` (${tableInfo.description})` : ''}`,
        details: tableInfo,
        req
      })
    }
    
    res.json({ message: 'Table deleted successfully' })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

module.exports = router

