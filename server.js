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
  // Simulated ML response - returns different meal data based on image URL
  // In production, this would process the image with a real ML model
  const imageUrl = req.body.imageUrl || '';
  
  let response;
  
  // Different meal data for different images
  if (imageUrl.includes('photo-1525755662778')) {
    // General Tso's chicken image
    response = {
      confidence: 0.952,
      items: [
        { name: "General Tso's Chicken", calories: 420, carbs: 35, protein: 28, fat: 18, weight: 200 },
        { name: "White Rice", calories: 205, carbs: 45, protein: 4, fat: 0, weight: 150 },
        { name: "Broccoli", calories: 55, carbs: 11, protein: 5, fat: 1, weight: 100 },
        { name: "Orange Slices", calories: 30, carbs: 8, protein: 1, fat: 0, weight: 50 }
      ]
    };
  } else if (imageUrl.includes('photo-1504674900247')) {
    // Meat platter image
    response = {
      confidence: 0.968,
      items: [
        { name: "Grilled Steak", calories: 350, carbs: 0, protein: 45, fat: 18, weight: 180 },
        { name: "Tofu", calories: 180, carbs: 4, protein: 20, fat: 10, weight: 150 },
        { name: "Mixed Salad", calories: 45, carbs: 8, protein: 3, fat: 2, weight: 100 },
        { name: "Cashews", calories: 160, carbs: 9, protein: 5, fat: 13, weight: 30 }
      ]
    };
  } else if (imageUrl.includes('photo-1551218808')) {
    // Chopping vegetables image
    response = {
      confidence: 0.941,
      items: [
        { name: "Green Onions", calories: 32, carbs: 7, protein: 2, fat: 0, weight: 50 },
        { name: "Mushrooms", calories: 22, carbs: 3, protein: 3, fat: 0, weight: 100 },
        { name: "Diced Meat", calories: 280, carbs: 0, protein: 35, fat: 14, weight: 150 }
      ]
    };
  } else {
    // Default: Ramen (for the default snap image)
    response = {
      confidence: 0.964,
      items: [
        { name: "Ramen", calories: 280, carbs: 50, protein: 10, fat: 5, weight: 200 },
        { name: "Meatballs", calories: 220, carbs: 5, protein: 20, fat: 12, weight: 150 },
        { name: "Green onions", calories: 50, carbs: 10, protein: 2, fat: 0, weight: 30 }
      ]
    };
  }
  
  res.json(response);
});

// Start server
app.listen(PORT, () => {
  console.log(`NutriVision PoC server running on http://localhost:${PORT}`);
});
