// Simulated ML backend for NutriVision PoC
// This is a proof-of-concept stub that simulates food detection via ML

const express = require('express');
const path = require('path');

const app = express();
const PORT = 3000;

// Middleware to parse JSON bodies
app.use(express.json());

// Serve static files (index.html, styles.css, script.js)
app.use(express.static(__dirname));

// POST /detect endpoint - simulates ML food detection
app.post('/detect', (req, res) => {
  // Simulated ML response - returns hard-coded meal data
  // In production, this would process the image with a real ML model
  const response = {
    confidence: 0.964,
    items: [
      { name: "Ramen", calories: 280, carbs: 50, protein: 10, fat: 5, weight: 200 },
      { name: "Meatballs", calories: 220, carbs: 5, protein: 20, fat: 12, weight: 150 },
      { name: "Green onions", calories: 50, carbs: 10, protein: 2, fat: 0, weight: 30 }
    ]
  };
  
  res.json(response);
});

// Start server
app.listen(PORT, () => {
  console.log(`NutriVision PoC server running on http://localhost:${PORT}`);
});


