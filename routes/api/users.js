const express = require('express')
const router = express.Router()
const User = require('../../models/User')
const { usernameExists } = require('../../utils/userUtils')
const { logActivity } = require('../../utils/activityLogger')
const { extractUser } = require('../../middleware/auth')

// Apply middleware to extract user info
router.use(extractUser)

// Get all users
router.get('/', async (req, res) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 })
    res.json(users)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// Get user by ID
router.get('/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password')
    if (!user) {
      return res.status(404).json({ error: 'User not found' })
    }
    res.json(user)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// Create user
router.post('/', async (req, res) => {
  try {
    const { username, password, role } = req.body
    
    if (!username || !password) {
      return res.status(400).json({ error: 'Username and password are required' })
    }
    
    // Case-insensitive username check
    if (await usernameExists(username)) {
      return res.status(400).json({ error: 'Username already exists' })
    }
    
    const user = new User({
      username,
      password,
      role: role || 'user'
    })
    
    await user.save()
    const userResponse = user.toObject()
    delete userResponse.password
    
    // Log activity
    if (req.user) {
      await logActivity({
        userId: req.user.id,
        username: req.user.username,
        action: 'create_user',
        entityType: 'user',
        entityId: user._id,
        description: `Создан пользователь: ${user.username} (${user.role})`,
        details: { username: user.username, role: user.role },
        req
      })
    }
    
    res.status(201).json(userResponse)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// Update user
router.put('/:id', async (req, res) => {
  try {
    const { username, password, role } = req.body
    
    const user = await User.findById(req.params.id)
    if (!user) {
      return res.status(404).json({ error: 'User not found' })
    }
    
    // Save old values
    const oldValues = {
      username: user.username,
      role: user.role
    }
    
    // Update fields
    if (username) {
      // Case-insensitive username check (excluding current user)
      if (await usernameExists(username, user._id)) {
        return res.status(400).json({ error: 'Username already exists' })
      }
      user.username = username
    }
    if (password) {
      // Set password directly - pre-save hook will hash it
      user.password = password
      // Mark password as modified to trigger pre-save hook
      user.markModified('password')
    }
    if (role) user.role = role
    
    // Save user - this will trigger pre-save hook to hash password
    await user.save()
    
    const userResponse = user.toObject()
    delete userResponse.password
    
    // Prepare changes description
    const changes = []
    if (username && username !== oldValues.username) {
      changes.push(`Имя пользователя: "${oldValues.username}" → "${username}"`)
    }
    if (role && role !== oldValues.role) {
      changes.push(`Роль: ${oldValues.role} → ${role}`)
    }
    if (password) {
      changes.push('Пароль: изменён')
    }
    
    // Log activity
    if (req.user) {
      await logActivity({
        userId: req.user.id,
        username: req.user.username,
        action: 'update_user',
        entityType: 'user',
        entityId: user._id,
        description: `Отредактирован пользователь: ${user.username}`,
        details: {
          old: oldValues,
          new: { username: user.username, role: user.role },
          changes: changes
        },
        req
      })
    }
    
    res.json(userResponse)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// Delete user
router.delete('/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
    if (!user) {
      return res.status(404).json({ error: 'User not found' })
    }
    
    const userInfo = { username: user.username, role: user.role }
    await User.findByIdAndDelete(req.params.id)
    
    // Log activity
    if (req.user) {
      await logActivity({
        userId: req.user.id,
        username: req.user.username,
        action: 'delete_user',
        entityType: 'user',
        entityId: req.params.id,
        description: `Удалён пользователь: ${userInfo.username} (${userInfo.role})`,
        details: userInfo,
        req
      })
    }
    
    res.json({ message: 'User deleted successfully' })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

module.exports = router

