const express = require('express');
const router = express.Router();
const Game = require('../models/Game');

// Start Game
router.post('/start', async (req, res) => {
  try {
    const game = await Game.create({
      score: 0,
      status: 'active'
    });

    res.status(201).json({
      success: true,
      message: 'Game started successfully',
      game
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Get Game History
router.get('/history', async (req, res) => {
  try {
    const games = await Game.find({
      status: 'completed'
    }).sort({ completedAt: -1 });

    res.json({
      success: true,
      games
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Complete Game
router.post('/complete', async (req, res) => {
  try {
    const { gameId, score } = req.body;

    if (
      !gameId ||
      !Number.isInteger(score) ||
      score < 0
    ) {
      return res.status(400).json({
        success: false,
        message: 'Valid gameId and score are required'
      });
    }

    const game = await Game.findByIdAndUpdate(
      gameId,
      {
        score: score,
        status: 'completed',
        completedAt: new Date()
      },
      {
        new: true,
        runValidators: true
      }
    );

    if (!game) {
      return res.status(404).json({
        success: false,
        message: 'Game not found'
      });
    }

    res.json({
      success: true,
      message: 'Game completed successfully',
      game
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

module.exports = router;