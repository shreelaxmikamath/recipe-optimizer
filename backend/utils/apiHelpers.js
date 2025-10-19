const axios = require('axios');

// Spoonacular API Base URL
const SPOONACULAR_BASE_URL = 'https://api.spoonacular.com';

// Edamam API Base URL
const EDAMAM_BASE_URL = 'https://api.edamam.com/api/recipes/v2';

/**
 * Fetch recipes from Spoonacular API
 * @param {string} query - Search query
 * @param {number} number - Number of recipes to fetch
 * @returns {Promise} - Array of recipes
 */
exports.fetchSpoonacularRecipes = async (query, number = 10) => {
  try {
    const response = await axios.get(
      `${SPOONACULAR_BASE_URL}/recipes/complexSearch`,
      {
        params: {
          apiKey: process.env.SPOONACULAR_API_KEY,
          query: query,
          number: number,
          addRecipeInformation: true,
          fillIngredients: true,
          addRecipeNutrition: true,
        },
      }
    );

    return response.data.results;
  } catch (error) {
    console.error('Spoonacular API Error:', error.response?.data || error.message);
    throw new Error('Failed to fetch recipes from Spoonacular');
  }
};

/**
 * Get detailed recipe information from Spoonacular
 * @param {number} recipeId - Spoonacular recipe ID
 * @returns {Promise} - Detailed recipe object
 */
exports.getSpoonacularRecipeDetails = async (recipeId) => {
  try {
    const response = await axios.get(
      `${SPOONACULAR_BASE_URL}/recipes/${recipeId}/information`,
      {
        params: {
          apiKey: process.env.SPOONACULAR_API_KEY,
          includeNutrition: true,
        },
      }
    );

    return response.data;
  } catch (error) {
    console.error('Spoonacular API Error:', error.response?.data || error.message);
    throw new Error('Failed to fetch recipe details from Spoonacular');
  }
};

/**
 * Fetch recipes from Edamam API
 * @param {string} query - Search query
 * @param {number} from - Pagination start
 * @param {number} to - Pagination end
 * @returns {Promise} - Array of recipes
 */
exports.fetchEdamamRecipes = async (query, from = 0, to = 10) => {
  try {
    const response = await axios.get(EDAMAM_BASE_URL, {
      params: {
        type: 'public',
        q: query,
        app_id: process.env.EDAMAM_APP_ID,
        app_key: process.env.EDAMAM_APP_KEY,
        from: from,
        to: to,
      },
      headers: {
        'Edamam-Account-User': process.env.EDAMAM_APP_ID, // <-- Add this
      },
    });

    return response.data.hits;
  } catch (error) {
    console.error('Edamam API Error:', error.response?.data || error.message);
    throw new Error('Failed to fetch recipes from Edamam');
  }
};

/**
 * Get nutritional analysis from Edamam
 * @param {Array} ingredients - Array of ingredient strings
 * @returns {Promise} - Nutritional data
 */
exports.getEdamamNutrition = async (ingredients) => {
  try {
    const response = await axios.post(
      'https://api.edamam.com/api/nutrition-details',
      {
        title: 'Recipe',
        ingr: ingredients,
      },
      {
        params: {
          app_id: process.env.EDAMAM_APP_ID,
          app_key: process.env.EDAMAM_APP_KEY,
        },
      }
    );

    return response.data;
  } catch (error) {
    console.error('Edamam Nutrition API Error:', error.response?.data || error.message);
    throw new Error('Failed to get nutritional analysis from Edamam');
  }
};

/**
 * Map Spoonacular recipe to our Recipe schema
 * @param {Object} spoonacularRecipe - Recipe from Spoonacular API
 * @returns {Object} - Recipe object matching our schema
 */
exports.mapSpoonacularToSchema = (spoonacularRecipe) => {
  const nutrition = spoonacularRecipe.nutrition?.nutrients || [];
  
  const getNutrient = (name) => {
    const nutrient = nutrition.find(n => n.name === name);
    return nutrient ? Math.round(nutrient.amount) : 0;
  };

  // Map ingredients
  const ingredients = spoonacularRecipe.extendedIngredients?.map(ing => ({
    name: ing.name,
    quantity: ing.amount || 1,
    unit: ing.unit || 'unit',
  })) || [];

  // Detect allergens from ingredients
  const allergenKeywords = {
    Dairy: ['milk', 'cheese', 'butter', 'cream', 'yogurt'],
    Eggs: ['egg'],
    Nuts: ['almond', 'walnut', 'cashew', 'pecan', 'hazelnut'],
    Peanuts: ['peanut'],
    Shellfish: ['shrimp', 'crab', 'lobster'],
    Soy: ['soy', 'tofu'],
    Wheat: ['wheat', 'flour'],
    Gluten: ['gluten', 'wheat', 'barley'],
    Fish: ['fish', 'salmon', 'tuna'],
  };

  const allergens = [];
  const ingredientText = ingredients.map(i => i.name.toLowerCase()).join(' ');
  
  for (const [allergen, keywords] of Object.entries(allergenKeywords)) {
    if (keywords.some(keyword => ingredientText.includes(keyword))) {
      allergens.push(allergen);
    }
  }

  // Determine cuisine
  const cuisineMap = {
    'indian': 'Indian',
    'chinese': 'Chinese',
    'italian': 'Italian',
    'mexican': 'Mexican',
    'american': 'American',
    'thai': 'Thai',
    'japanese': 'Japanese',
    'mediterranean': 'Mediterranean',
    'french': 'French',
    'korean': 'Korean',
  };

  let cuisine = 'Other';
  if (spoonacularRecipe.cuisines && spoonacularRecipe.cuisines.length > 0) {
    const firstCuisine = spoonacularRecipe.cuisines[0].toLowerCase();
    cuisine = cuisineMap[firstCuisine] || 'Other';
  }

  // Determine diet type
  let dietType = 'Non-Vegetarian';
  if (spoonacularRecipe.vegetarian) dietType = 'Vegetarian';
  if (spoonacularRecipe.vegan) dietType = 'Vegan';

  return {
    spoonacularId: spoonacularRecipe.id, // ⭐ Include original Spoonacular ID
    name: spoonacularRecipe.title,
    ingredients: ingredients,
    calories: getNutrient('Calories'),
    macros: {
      protein: getNutrient('Protein'),
      carbs: getNutrient('Carbohydrates'),
      fats: getNutrient('Fat'),
    },
    cost: Math.round(spoonacularRecipe.pricePerServing / 10 || 100), // Convert cents to rupees approximation
    prepTime: spoonacularRecipe.readyInMinutes || 30,
    cuisine: cuisine,
    allergens: allergens.length > 0 ? allergens : ['None'],
    rating: Math.min(5, (spoonacularRecipe.spoonacularScore || 50) / 20),
    instructions: spoonacularRecipe.instructions || spoonacularRecipe.summary || '',
    imageUrl: spoonacularRecipe.image || '',
    servings: spoonacularRecipe.servings || 1,
    dietType: dietType,
  };
};

/**
 * Map Edamam recipe to our Recipe schema
 * @param {Object} edamamHit - Recipe hit from Edamam API
 * @returns {Object} - Recipe object matching our schema
 */
exports.mapEdamamToSchema = (edamamHit) => {
  const recipe = edamamHit.recipe;

  // Map ingredients
  const ingredients = recipe.ingredients?.map(ing => ({
    name: ing.food,
    quantity: ing.quantity || 1,
    unit: ing.measure || 'unit',
  })) || [];

  // Map allergens from health labels
  const allergenMap = {
    'DAIRY_FREE': 'Dairy',
    'EGG_FREE': 'Eggs',
    'TREE_NUT_FREE': 'Nuts',
    'PEANUT_FREE': 'Peanuts',
    'SHELLFISH_FREE': 'Shellfish',
    'SOY_FREE': 'Soy',
    'WHEAT_FREE': 'Wheat',
    'FISH_FREE': 'Fish',
  };

  const allergens = [];
  recipe.healthLabels?.forEach(label => {
    // If NOT free from allergen, it contains it
    const containsAllergen = !label.includes('_FREE');
    if (containsAllergen && allergenMap[label]) {
      allergens.push(allergenMap[label]);
    }
  });

  // Map cuisine
  const cuisineMap = {
    'indian': 'Indian',
    'chinese': 'Chinese',
    'italian': 'Italian',
    'mexican': 'Mexican',
    'american': 'American',
    'thai': 'Thai',
    'japanese': 'Japanese',
    'mediterranean': 'Mediterranean',
    'french': 'French',
    'korean': 'Korean',
  };

  let cuisine = 'Other';
  if (recipe.cuisineType && recipe.cuisineType.length > 0) {
    const firstCuisine = recipe.cuisineType[0].toLowerCase();
    cuisine = cuisineMap[firstCuisine] || 'Other';
  }

  // Determine diet type from labels
  let dietType = 'Non-Vegetarian';
  if (recipe.dietLabels?.includes('Vegan')) dietType = 'Vegan';
  else if (recipe.dietLabels?.includes('Vegetarian')) dietType = 'Vegetarian';

  const totalNutrients = recipe.totalNutrients;
  const servings = recipe.yield || 1;

  return {
    name: recipe.label,
    ingredients: ingredients,
    calories: Math.round((totalNutrients?.ENERC_KCAL?.quantity || 0) / servings),
    macros: {
      protein: Math.round((totalNutrients?.PROCNT?.quantity || 0) / servings),
      carbs: Math.round((totalNutrients?.CHOCDF?.quantity || 0) / servings),
      fats: Math.round((totalNutrients?.FAT?.quantity || 0) / servings),
    },
    cost: Math.round(Math.random() * 200 + 50), // Random cost (Edamam doesn't provide cost)
    prepTime: recipe.totalTime || 30,
    cuisine: cuisine,
    allergens: allergens.length > 0 ? allergens : ['None'],
    rating: 4, // Default rating
    instructions: recipe.url || '', // Edamam provides external URL
    imageUrl: recipe.image || '',
    servings: servings,
    dietType: dietType,
  };
};