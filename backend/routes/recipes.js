const express = require('express');
const router = express.Router();
const {
  getAllRecipes,
  getRecipe,
  createRecipe,
  updateRecipe,
  deleteRecipe,
  filterRecipes,
} = require('../controllers/recipeController');

// Base routes
router.route('/')
  .get(getAllRecipes)
  .post(createRecipe);

// Filter route
router.route('/filter')
  .get(filterRecipes);

// Individual recipe routes
router.route('/:id')
  .get(getRecipe)
  .put(updateRecipe)
  .delete(deleteRecipe);

module.exports = router;