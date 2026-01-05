const User = require('../models/User')

/**
 * Escape special regex characters
 * @param {string} str - String to escape
 * @returns {string} Escaped string
 */
function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

/**
 * Find user by username (case-insensitive)
 * @param {string} username - Username to search for
 * @returns {Promise<Object|null>} User document or null
 */
async function findUserByUsername(username) {
  if (!username || typeof username !== 'string') {
    return null
  }
  const escapedUsername = escapeRegex(username)
  return User.findOne({ username: new RegExp(`^${escapedUsername}$`, 'i') })
}

/**
 * Check if username exists (case-insensitive, excluding optional userId)
 * @param {string} username - Username to check
 * @param {string} [excludeUserId] - Optional user ID to exclude from check
 * @returns {Promise<boolean>} True if username exists
 */
async function usernameExists(username, excludeUserId = null) {
  if (!username || typeof username !== 'string') {
    return false
  }
  const escapedUsername = escapeRegex(username)
  const query = { username: new RegExp(`^${escapedUsername}$`, 'i') }
  if (excludeUserId) {
    query._id = { $ne: excludeUserId }
  }
  const existingUser = await User.findOne(query)
  return !!existingUser
}

module.exports = {
  findUserByUsername,
  usernameExists
}

