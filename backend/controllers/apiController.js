const Recipe = require('../models/Recipe');
const {
  fetchSpoonacularRecipes,
  getSpoonacularRecipeDetails,
  fetchEdamamRecipes,
  mapSpoonacularToSchema,
  mapEdamamToSchema,
} = require('../utils/apiHelpers');

// @desc    Search recipes from Spoonacular
// @route   GET /api/external/spoonacular/search
// @access  Public
exports.searchSpoonacular = async (req, res) => {
  try {
    const { query, number } = req.query;

    if (!query) {
      return res.status(400).json({
        success: false,
        error: 'Please provide a search query',
      });
    }

    const recipes = await fetchSpoonacularRecipes(query, number || 10);

    // Map to our schema
    const mappedRecipes = recipes.map(mapSpoonacularToSchema);

    res.status(200).json({
      success: true,
      source: 'Spoonacular',
      count: mappedRecipes.length,
      data: mappedRecipes,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

// @desc    Get detailed recipe from Spoonacular and save to DB
// @route   POST /api/external/spoonacular/:id/save
// @access  Public
exports.saveSpoonacularRecipe = async (req, res) => {
  try {
    const { id } = req.params;

    // Fetch detailed recipe from Spoonacular
    const spoonacularRecipe = await getSpoonacularRecipeDetails(id);

    // Map to our schema
    const mappedRecipe = mapSpoonacularToSchema(spoonacularRecipe);

    // Check if recipe already exists
    const existingRecipe = await Recipe.findOne({ name: mappedRecipe.name });
    
    if (existingRecipe) {
      return res.status(400).json({
        success: false,
        error: 'Recipe already exists in database',
        data: existingRecipe,
      });
    }

    // Save to database
    const recipe = await Recipe.create(mappedRecipe);

    res.status(201).json({
      success: true,
      message: 'Recipe saved from Spoonacular',
      data: recipe,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

// @desc    Search recipes from Edamam
// @route   GET /api/external/edamam/search
// @access  Public
exports.searchEdamam = async (req, res) => {
  try {
    const { query, from, to } = req.query;

    if (!query) {
      return res.status(400).json({
        success: false,
        error: 'Please provide a search query',
      });
    }

    const hits = await fetchEdamamRecipes(query, from || 0, to || 10);

    // Map to our schema
    const mappedRecipes = hits.map(mapEdamamToSchema);

    res.status(200).json({
      success: true,
      source: 'Edamam',
      count: mappedRecipes.length,
      data: mappedRecipes,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

// @desc    Save Edamam recipe to database
// @route   POST /api/external/edamam/save
// @access  Public
exports.saveEdamamRecipe = async (req, res) => {
  try {
    const recipeData = req.body;

    if (!recipeData || !recipeData.name) {
      return res.status(400).json({
        success: false,
        error: 'Please provide recipe data',
      });
    }

    // Check if recipe already exists
    const existingRecipe = await Recipe.findOne({ name: recipeData.name });
    
    if (existingRecipe) {
      return res.status(400).json({
        success: false,
        error: 'Recipe already exists in database',
        data: existingRecipe,
      });
    }

    // Save to database
    const recipe = await Recipe.create(recipeData);

    res.status(201).json({
      success: true,
      message: 'Recipe saved from Edamam',
      data: recipe,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

// @desc    Bulk import recipes from external API
// @route   POST /api/external/bulk-import
// @access  Public
exports.bulkImportRecipes = async (req, res) => {
  try {
    const { source, query, count } = req.body;

    if (!source || !query) {
      return res.status(400).json({
        success: false,
        error: 'Please provide source (spoonacular/edamam) and query',
      });
    }

    let recipes = [];

    if (source === 'spoonacular') {
      const spoonacularRecipes = await fetchSpoonacularRecipes(query, count || 10);
      recipes = spoonacularRecipes.map(mapSpoonacularToSchema);
    } else if (source === 'edamam') {
      const edamamHits = await fetchEdamamRecipes(query, 0, count || 10);
      recipes = edamamHits.map(mapEdamamToSchema);
    } else {
      return res.status(400).json({
        success: false,
        error: 'Invalid source. Use "spoonacular" or "edamam"',
      });
    }

    // Filter out duplicates
    const savedRecipes = [];
    const skippedRecipes = [];

    for (const recipe of recipes) {
      const exists = await Recipe.findOne({ name: recipe.name });
      
      if (!exists) {
        const saved = await Recipe.create(recipe);
        savedRecipes.push(saved);
      } else {
        skippedRecipes.push(recipe.name);
      }
    }

    res.status(201).json({
      success: true,
      message: `Bulk import completed from ${source}`,
      saved: savedRecipes.length,
      skipped: skippedRecipes.length,
      skippedRecipes: skippedRecipes,
      data: savedRecipes,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

// @desc    Test API connections
// @route   GET /api/external/test
// @access  Public
exports.testAPIs = async (req, res) => {
  const results = {
    spoonacular: { status: 'not tested', error: null },
    edamam: { status: 'not tested', error: null },
  };

  // Test Spoonacular
  try {
    await fetchSpoonacularRecipes('chicken', 1);
    results.spoonacular.status = 'connected';
  } catch (error) {
    results.spoonacular.status = 'failed';
    results.spoonacular.error = error.message;
  }

  // Test Edamam
  try {
    await fetchEdamamRecipes('pasta', 0, 1);
    results.edamam.status = 'connected';
  } catch (error) {
    results.edamam.status = 'failed';
    results.edamam.error = error.message;
  }

  const allConnected = results.spoonacular.status === 'connected' && 
                       results.edamam.status === 'connected';

  res.status(allConnected ? 200 : 500).json({
    success: allConnected,
    message: allConnected ? 'All APIs connected successfully' : 'Some APIs failed to connect',
    results: results,
  });
};