const express = require('express');
const router = express.Router();
const {
  sortRecipes,
  compareAlgorithms,
  getAlgorithmInfo,
  searchRecipes,
  compareSearchAlgorithms,
} = require('../controllers/algorithmController');

// Sort recipes with specific algorithm
router.get('/sort', sortRecipes);

// Compare all sorting algorithms
router.get('/compare', compareAlgorithms);

// Get algorithm information
router.get('/info', getAlgorithmInfo);

// Search recipes using binary/linear search
router.get('/search', searchRecipes);

// Compare search algorithms
router.get('/search-compare', compareSearchAlgorithms);

module.exports = router;