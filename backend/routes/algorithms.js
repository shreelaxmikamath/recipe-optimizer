const express = require('express');
const router = express.Router();
const {
  sortRecipes,
  compareAlgorithms,
  getAlgorithmInfo,
} = require('../controllers/algorithmController');

// Sort recipes with specific algorithm
router.get('/sort', sortRecipes);

// Compare all algorithms
router.get('/compare', compareAlgorithms);

// Get algorithm information
router.get('/info', getAlgorithmInfo);

module.exports = router;