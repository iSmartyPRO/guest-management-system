const express = require('express')
const router = express.Router()
const ActivityLog = require('../../models/ActivityLog')

// Get all activity logs with pagination
router.get('/', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1
    const limit = parseInt(req.query.limit) || 50
    const skip = (page - 1) * limit
    
    // Optional filters
    const { action, entityType, userId } = req.query
    const filter = {}
    
    if (action) filter.action = action
    if (entityType) filter.entityType = entityType
    if (userId) filter.user = userId
    
    const logs = await ActivityLog.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('user', 'username role')
      .lean()
    
    const total = await ActivityLog.countDocuments(filter)
    
    res.json({
      logs,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// Get activity logs by user
router.get('/user/:userId', async (req, res) => {
  try {
    const { userId } = req.params
    const page = parseInt(req.query.page) || 1
    const limit = parseInt(req.query.limit) || 50
    const skip = (page - 1) * limit
    
    const logs = await ActivityLog.find({ user: userId })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('user', 'username role')
      .lean()
    
    const total = await ActivityLog.countDocuments({ user: userId })
    
    res.json({
      logs,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// Get login history (auth actions)
router.get('/auth/history', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1
    const limit = parseInt(req.query.limit) || 50
    const skip = (page - 1) * limit
    
    const logs = await ActivityLog.find({ action: 'login' })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('user', 'username role')
      .lean()
    
    const total = await ActivityLog.countDocuments({ action: 'login' })
    
    res.json({
      logs,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

module.exports = router

