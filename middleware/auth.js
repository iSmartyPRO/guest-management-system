/**
 * Middleware to extract user info from request
 * In production, this should validate JWT tokens or sessions
 * For now, we'll use X-User-Id and X-Username headers
 */
function extractUser(req, res, next) {
  // Try to get user info from headers (sent by client)
  const userId = req.headers['x-user-id']
  const username = req.headers['x-username']
  
  if (userId && username) {
    req.user = {
      id: userId,
      username: username
    }
  }
  
  next()
}

module.exports = {
  extractUser
}

