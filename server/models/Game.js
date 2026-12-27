
const mongoose = require('mongoose');

const gameSchema = new mongoose.Schema({
  score: {
    type: Number,
    default: 0,
    min: 0
  },

  status: {
    type: String,
    enum: ['active', 'completed'],
    default: 'active'
  },

  startedAt: {
    type: Date,
    default: Date.now
  },

  completedAt: {
    type: Date,
    default: null
  }
});

module.exports = mongoose.model('Game', gameSchema);


