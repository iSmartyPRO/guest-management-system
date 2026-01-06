const express = require('express')
const router = express.Router()
const { findUserByUsername } = require('../../utils/userUtils')
const { logActivity } = require('../../utils/activityLogger')

// Login
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body
    
    if (!username || !password) {
      return res.status(400).json({ error: 'Username and password are required' })
    }
    
    // Case-insensitive username search
    const user = await findUserByUsername(username)
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' })
    }
    
    const isMatch = await user.comparePassword(password)
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid credentials' })
    }
    
    // Log successful login
    await logActivity({
      userId: user._id,
      username: user.username,
      action: 'login',
      entityType: 'auth',
      description: `Пользователь ${user.username} выполнил вход в систему`,
      req
    })
    
    // Simple session (in production use JWT or sessions)
    res.json({ 
      success: true, 
      user: { 
        id: user._id, 
        username: user.username, 
        role: user.role 
      } 
    })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

module.exports = router

