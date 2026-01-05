const express = require('express')
const router = express.Router()
const User = require('../../models/User')
const { usernameExists } = require('../../utils/userUtils')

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
    res.json(userResponse)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// Delete user
router.delete('/:id', async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id)
    if (!user) {
      return res.status(404).json({ error: 'User not found' })
    }
    res.json({ message: 'User deleted successfully' })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

module.exports = router

