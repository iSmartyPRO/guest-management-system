const mongoose = require('mongoose')

const tableSchema = new mongoose.Schema({
  number: {
    type: Number,
    required: true,
    unique: true,
    min: 1,
    max: 30
  },
  capacity: {
    type: Number,
    default: 12
  },
  status: {
    type: String,
    enum: ['available', 'occupied', 'reserved'],
    default: 'available'
  },
  description: {
    type: String,
    trim: true,
    default: ''
  }
}, {
  timestamps: true
})

module.exports = mongoose.model('Table', tableSchema)

