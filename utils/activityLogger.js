const ActivityLog = require('../models/ActivityLog')
const { getIpGeolocation } = require('./ipGeolocation')

/**
 * Get client IP address from request
 * @param {Object} req - Express request object
 * @returns {string} IP address
 */
function getClientIp(req) {
  return req.headers['x-forwarded-for']?.split(',')[0] || 
         req.headers['x-real-ip'] || 
         req.connection?.remoteAddress || 
         req.socket?.remoteAddress ||
         'unknown'
}

/**
 * Log user activity
 * @param {Object} options - Log options
 * @param {string} options.userId - User ID
 * @param {string} options.username - Username
 * @param {string} options.action - Action type
 * @param {string} options.entityType - Entity type (guest, table, user, auth)
 * @param {string} [options.entityId] - Entity ID
 * @param {string} options.description - Description of the action
 * @param {Object} [options.details] - Additional details
 * @param {Object} [options.req] - Express request object (for IP)
 */
async function logActivity({
  userId,
  username,
  action,
  entityType,
  entityId = null,
  description,
  details = {},
  req = null
}) {
  try {
    const ipAddress = req ? getClientIp(req) : null
    
    // Try to get geolocation (with timeout to not block)
    let ipGeolocation = null
    if (ipAddress && ipAddress !== 'unknown') {
      try {
        // Use Promise.race to add timeout
        const geoPromise = getIpGeolocation(ipAddress)
        const timeoutPromise = new Promise((resolve) => setTimeout(() => resolve(null), 2000))
        ipGeolocation = await Promise.race([geoPromise, timeoutPromise])
      } catch (error) {
        // Silently fail - continue without geolocation
      }
    }
    
    await ActivityLog.create({
      user: userId,
      username,
      action,
      entityType,
      entityId,
      description,
      details,
      ipAddress,
      ipGeolocation
    })
  } catch (error) {
    // Don't throw error, just log to console
    // Activity logging should not break the main flow
    console.error('Error logging activity:', error)
  }
}

module.exports = {
  logActivity,
  getClientIp
}

