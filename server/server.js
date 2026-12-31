
const dns = require('dns');
dns.setServers(['8.8.8.8', '1.1.1.1']);

const express = require('express');
const cors = require('cors');
require('dotenv').config();

const connectDB = require('./config/db');
const gameRoutes = require('./routes/gameRoutes');

const app = express();

app.use(cors());
app.use(express.json());

// MongoDB Connection temporarily disabled
connectDB();

// Test Route
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'BLOCK BLITZ Backend is running!'
  });
});

// Game Routes
app.use('/api/games', gameRoutes);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`BLOCK BLITZ Server running on port ${PORT}`);
});
