const express = require('express');
const router = express.Router();
const {
  searchSpoonacular,
  saveSpoonacularRecipe,
  searchEdamam,
  saveEdamamRecipe,
  bulkImportRecipes,
  testAPIs,
} = require('../controllers/apiController');

// Test API connections
router.get('/test', testAPIs);

// Spoonacular routes
router.get('/spoonacular/search', searchSpoonacular);
router.post('/spoonacular/:id/save', saveSpoonacularRecipe);

// Edamam routes
router.get('/edamam/search', searchEdamam);
router.post('/edamam/save', saveEdamamRecipe);

// Bulk import
router.post('/bulk-import', bulkImportRecipes);

module.exports = router;