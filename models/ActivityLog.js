const mongoose = require('mongoose')

const activityLogSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  username: {
    type: String,
    required: true
  },
  action: {
    type: String,
    required: true,
    enum: [
      'login',
      'logout',
      'create_guest',
      'update_guest',
      'delete_guest',
      'import_guests',
      'create_table',
      'update_table',
      'delete_table',
      'create_user',
      'update_user',
      'delete_user'
    ]
  },
  entityType: {
    type: String,
    enum: ['guest', 'table', 'user', 'auth'],
    required: true
  },
  entityId: {
    type: mongoose.Schema.Types.ObjectId,
    default: null
  },
  description: {
    type: String,
    required: true
  },
  details: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  },
  ipAddress: {
    type: String,
    default: null
  },
  ipGeolocation: {
    type: {
      country: { type: String, default: null },
      countryCode: { type: String, default: null },
      region: { type: String, default: null },
      city: { type: String, default: null },
      zip: { type: String, default: null },
      timezone: { type: String, default: null },
      isp: { type: String, default: null },
      org: { type: String, default: null },
      coordinates: {
        lat: { type: Number, default: null },
        lon: { type: Number, default: null }
      }
    },
    default: null
  }
}, {
  timestamps: true
})

// Index for faster queries
activityLogSchema.index({ createdAt: -1 })
activityLogSchema.index({ user: 1, createdAt: -1 })
activityLogSchema.index({ action: 1, createdAt: -1 })

module.exports = mongoose.model('ActivityLog', activityLogSchema)

