const mongoose = require('mongoose')

const guestSchema = new mongoose.Schema({
  tableNumber: {
    type: Number,
    required: true,
    min: 1,
    max: 30
  },
  fullName: {
    type: String,
    required: true,
    trim: true
  },
  place: {
    type: String,
    trim: true,
    default: ''
  }
}, {
  timestamps: true
})

module.exports = mongoose.model('Guest', guestSchema)

