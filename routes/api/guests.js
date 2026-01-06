const express = require('express')
const router = express.Router()
const multer = require('multer')
const xlsx = require('xlsx')
const Guest = require('../../models/Guest')
const { validateTableNumber } = require('../../utils/validation')
const { parseGuestRow } = require('../../utils/excelParser')
const { logActivity } = require('../../utils/activityLogger')
const { extractUser } = require('../../middleware/auth')

// Apply middleware to extract user info
router.use(extractUser)

// Configure multer for file upload
const upload = multer({ 
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 } // 5MB limit
})

// Get all guests with optional search
router.get('/', async (req, res) => {
  try {
    const { search } = req.query
    let query = {}
    
    if (search) {
      query = {
        $or: [
          { fullName: { $regex: search, $options: 'i' } },
          { place: { $regex: search, $options: 'i' } }
        ]
      }
    }
    
    const guests = await Guest.find(query).sort({ tableNumber: 1, createdAt: 1 })
    res.json(guests)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// Get guest by ID
router.get('/:id', async (req, res) => {
  try {
    const guest = await Guest.findById(req.params.id)
    if (!guest) {
      return res.status(404).json({ error: 'Guest not found' })
    }
    res.json(guest)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// Create guest
router.post('/', async (req, res) => {
  try {
    const { tableNumber, fullName, place } = req.body
    
    if (!tableNumber || !fullName) {
      return res.status(400).json({ error: 'Table number and full name are required' })
    }
    
    const tableValidation = validateTableNumber(tableNumber)
    if (!tableValidation.valid) {
      return res.status(400).json({ error: tableValidation.error })
    }
    
    const guest = new Guest({
      tableNumber,
      fullName,
      place: place || ''
    })
    
    await guest.save()
    
    // Log activity
    if (req.user) {
      await logActivity({
        userId: req.user.id,
        username: req.user.username,
        action: 'create_guest',
        entityType: 'guest',
        entityId: guest._id,
        description: `Добавлен гость: ${guest.fullName} (Стол ${guest.tableNumber})`,
        details: { tableNumber: guest.tableNumber, fullName: guest.fullName, place: guest.place },
        req
      })
    }
    
    res.status(201).json(guest)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// Update guest
router.put('/:id', async (req, res) => {
  try {
    const { tableNumber, fullName, place } = req.body
    
    if (tableNumber !== undefined) {
      const tableValidation = validateTableNumber(tableNumber)
      if (!tableValidation.valid) {
        return res.status(400).json({ error: tableValidation.error })
      }
    }
    
    // Get old values before update
    const oldGuest = await Guest.findById(req.params.id)
    if (!oldGuest) {
      return res.status(404).json({ error: 'Guest not found' })
    }
    
    const oldValues = {
      tableNumber: oldGuest.tableNumber,
      fullName: oldGuest.fullName,
      place: oldGuest.place || ''
    }
    
    const guest = await Guest.findByIdAndUpdate(
      req.params.id,
      {
        ...(tableNumber && { tableNumber }),
        ...(fullName && { fullName }),
        ...(place !== undefined && { place })
      },
      { new: true, runValidators: true }
    )
    
    if (!guest) {
      return res.status(404).json({ error: 'Guest not found' })
    }
    
    // Prepare changes description
    const changes = []
    if (tableNumber !== undefined && tableNumber !== oldValues.tableNumber) {
      changes.push(`Стол: ${oldValues.tableNumber} → ${tableNumber}`)
    }
    if (fullName && fullName !== oldValues.fullName) {
      changes.push(`ФИО: "${oldValues.fullName}" → "${fullName}"`)
    }
    if (place !== undefined && place !== oldValues.place) {
      changes.push(`Место: "${oldValues.place || '(пусто)'}" → "${place || '(пусто)'}"`)
    }
    
    // Log activity
    if (req.user) {
      await logActivity({
        userId: req.user.id,
        username: req.user.username,
        action: 'update_guest',
        entityType: 'guest',
        entityId: guest._id,
        description: `Отредактирован гость: ${guest.fullName} (Стол ${guest.tableNumber})`,
        details: {
          old: oldValues,
          new: { tableNumber: guest.tableNumber, fullName: guest.fullName, place: guest.place || '' },
          changes: changes
        },
        req
      })
    }
    
    res.json(guest)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// Delete guest
router.delete('/:id', async (req, res) => {
  try {
    const guest = await Guest.findByIdAndDelete(req.params.id)
    if (!guest) {
      return res.status(404).json({ error: 'Guest not found' })
    }
    res.json({ message: 'Guest deleted successfully' })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// Import guests from Excel
router.post('/import', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' })
    }

    // Parse Excel file
    const workbook = xlsx.read(req.file.buffer, { type: 'buffer' })
    const sheetName = workbook.SheetNames[0]
    const worksheet = workbook.Sheets[sheetName]
    const data = xlsx.utils.sheet_to_json(worksheet)

    if (data.length === 0) {
      return res.status(400).json({ error: 'Excel file is empty' })
    }

    // Validate and process data
    const guests = []
    const errors = []
    
    for (let i = 0; i < data.length; i++) {
      const row = data[i]
      const rowNum = i + 2 // +2 because Excel starts at 1 and we have header
      
      const result = parseGuestRow(row, rowNum)
      if (result.error) {
        errors.push(result.error)
        continue
      }
      
      guests.push(result.guest)
    }

    if (guests.length === 0) {
      return res.status(400).json({ 
        error: 'No valid guests found in file',
        errors 
      })
    }

    // Insert guests
    const result = await Guest.insertMany(guests, { ordered: false })
    
    // Log activity
    if (req.user) {
      await logActivity({
        userId: req.user.id,
        username: req.user.username,
        action: 'import_guests',
        entityType: 'guest',
        description: `Импортировано гостей из Excel: ${result.length} из ${guests.length}`,
        details: { imported: result.length, total: guests.length, errors: errors.length },
        req
      })
    }
    
    res.json({
      success: true,
      imported: result.length,
      total: guests.length,
      errors: errors.length > 0 ? errors : undefined
    })
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ error: 'Some guests already exist' })
    }
    res.status(500).json({ error: error.message })
  }
})

module.exports = router

