const mongoose = require('mongoose');
const dotenv = require('dotenv');
const colors = require('colors');
const Recipe = require('../models/Recipe');
const {
  fetchSpoonacularRecipes,
  fetchEdamamRecipes,
  mapSpoonacularToSchema,
  mapEdamamToSchema,
} = require('../utils/apiHelpers');

// ✅ Load environment variables
dotenv.config({ path: '.env' });


// Connect to MongoDB
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('✅ MongoDB Connected'.green.bold);
  } catch (error) {
    console.error(`❌ Error: ${error.message}`.red);
    process.exit(1);
  }
};

// Recipe queries for variety
const recipeQueries = {
  spoonacular: [
    'chicken',
    'pasta',
    'salad',
    'soup',
    'pizza',
    'curry',
    'breakfast',
    'dessert',
  ],
  edamam: [
    'rice',
    'noodles',
    'vegetarian',
    'seafood',
    'beef',
    'sandwich',
    'smoothie',
    'cake',
  ],
};

// Seed from Spoonacular
const seedSpoonacular = async () => {
  console.log('\n🔍 Fetching recipes from Spoonacular...'.cyan);
  
  let totalSaved = 0;
  let totalSkipped = 0;
  const errors = [];

  for (const query of recipeQueries.spoonacular) {
    try {
      console.log(`\n📥 Searching for: "${query}"`.yellow);
      
      const recipes = await fetchSpoonacularRecipes(query, 6); // 6 recipes per query
      const mappedRecipes = recipes.map(mapSpoonacularToSchema);

      for (const recipe of mappedRecipes) {
        try {
          // Check if recipe already exists by name or spoonacularId
          const exists = await Recipe.findOne({
            $or: [
              { name: recipe.name },
              { spoonacularId: recipe.spoonacularId }
            ]
          });

          if (!exists) {
            await Recipe.create(recipe);
            console.log(`  ✅ Saved: ${recipe.name}`.green);
            totalSaved++;
          } else {
            console.log(`  ⏭️  Skipped (duplicate): ${recipe.name}`.gray);
            totalSkipped++;
          }
        } catch (err) {
          console.log(`  ❌ Error saving ${recipe.name}: ${err.message}`.red);
          errors.push({ recipe: recipe.name, error: err.message });
        }
      }

      // Wait 1 second between requests to avoid rate limiting
      await new Promise(resolve => setTimeout(resolve, 1000));
      
    } catch (error) {
      console.log(`  ❌ Error fetching ${query}: ${error.message}`.red);
      errors.push({ query, error: error.message });
    }
  }

  return { saved: totalSaved, skipped: totalSkipped, errors };
};

// Seed from Edamam
const seedEdamam = async () => {
  console.log('\n🔍 Fetching recipes from Edamam...'.cyan);
  
  let totalSaved = 0;
  let totalSkipped = 0;
  const errors = [];

  for (const query of recipeQueries.edamam) {
    try {
      console.log(`\n📥 Searching for: "${query}"`.yellow);
      
      const hits = await fetchEdamamRecipes(query, 0, 6); // 6 recipes per query
      const mappedRecipes = hits.map(mapEdamamToSchema);

      for (const recipe of mappedRecipes) {
        try {
          // Check if recipe already exists by name
          const exists = await Recipe.findOne({ name: recipe.name });

          if (!exists) {
            await Recipe.create(recipe);
            console.log(`  ✅ Saved: ${recipe.name}`.green);
            totalSaved++;
          } else {
            console.log(`  ⏭️  Skipped (duplicate): ${recipe.name}`.gray);
            totalSkipped++;
          }
        } catch (err) {
          console.log(`  ❌ Error saving ${recipe.name}: ${err.message}`.red);
          errors.push({ recipe: recipe.name, error: err.message });
        }
      }

      // Wait 1 second between requests
      await new Promise(resolve => setTimeout(resolve, 1000));
      
    } catch (error) {
      console.log(`  ❌ Error fetching ${query}: ${error.message}`.red);
      errors.push({ query, error: error.message });
    }
  }

  return { saved: totalSaved, skipped: totalSkipped, errors };
};

// Clear database (optional - use with caution!)
const clearDatabase = async () => {
  try {
    await Recipe.deleteMany({});
    console.log('🗑️  Database cleared'.red.bold);
  } catch (error) {
    console.error(`❌ Error clearing database: ${error.message}`.red);
  }
};

// Verify data integrity
const verifyData = async () => {
  console.log('\n🔍 Verifying data integrity...'.cyan);
  
  const recipes = await Recipe.find({});
  const issues = [];

  recipes.forEach(recipe => {
    // Check required fields
    if (!recipe.name) issues.push({ id: recipe._id, issue: 'Missing name' });
    if (!recipe.calories || recipe.calories < 0) issues.push({ id: recipe._id, issue: 'Invalid calories' });
    if (!recipe.cost || recipe.cost < 0) issues.push({ id: recipe._id, issue: 'Invalid cost' });
    if (!recipe.prepTime || recipe.prepTime < 0) issues.push({ id: recipe._id, issue: 'Invalid prep time' });
    if (!recipe.ingredients || recipe.ingredients.length === 0) issues.push({ id: recipe._id, issue: 'No ingredients' });
    
    // Check macros
    if (!recipe.macros || !recipe.macros.protein || !recipe.macros.carbs || !recipe.macros.fats) {
      issues.push({ id: recipe._id, issue: 'Incomplete macros' });
    }
  });

  if (issues.length === 0) {
    console.log('✅ All recipes verified successfully!'.green.bold);
  } else {
    console.log(`⚠️  Found ${issues.length} issues:`.yellow);
    issues.forEach(issue => {
      console.log(`  - Recipe ${issue.id}: ${issue.issue}`.yellow);
    });
  }

  return issues;
};

// Display statistics
const displayStats = async () => {
  console.log('\n📊 Database Statistics'.cyan.bold);
  console.log('='.repeat(50).cyan);

  const totalRecipes = await Recipe.countDocuments({});
  console.log(`Total Recipes: ${totalRecipes}`.green);

  // By cuisine
  const cuisines = await Recipe.aggregate([
    { $group: { _id: '$cuisine', count: { $sum: 1 } } },
    { $sort: { count: -1 } }
  ]);
  console.log('\n📍 By Cuisine:'.yellow);
  cuisines.forEach(c => console.log(`  ${c._id}: ${c.count}`));

  // By diet type
  const dietTypes = await Recipe.aggregate([
    { $group: { _id: '$dietType', count: { $sum: 1 } } },
    { $sort: { count: -1 } }
  ]);
  console.log('\n🥗 By Diet Type:'.yellow);
  dietTypes.forEach(d => console.log(`  ${d._id}: ${d.count}`));

  // Calorie range
  const calorieStats = await Recipe.aggregate([
    {
      $group: {
        _id: null,
        avgCalories: { $avg: '$calories' },
        minCalories: { $min: '$calories' },
        maxCalories: { $max: '$calories' },
      }
    }
  ]);
  console.log('\n🔥 Calorie Statistics:'.yellow);
  console.log(`  Average: ${Math.round(calorieStats[0].avgCalories)} kcal`);
  console.log(`  Range: ${calorieStats[0].minCalories} - ${calorieStats[0].maxCalories} kcal`);

  // Cost range
  const costStats = await Recipe.aggregate([
    {
      $group: {
        _id: null,
        avgCost: { $avg: '$cost' },
        minCost: { $min: '$cost' },
        maxCost: { $max: '$cost' },
      }
    }
  ]);
  console.log('\n💰 Cost Statistics:'.yellow);
  console.log(`  Average: ₹${Math.round(costStats[0].avgCost)}`);
  console.log(`  Range: ₹${costStats[0].minCost} - ₹${costStats[0].maxCost}`);

  // Prep time range
  const timeStats = await Recipe.aggregate([
    {
      $group: {
        _id: null,
        avgTime: { $avg: '$prepTime' },
        minTime: { $min: '$prepTime' },
        maxTime: { $max: '$prepTime' },
      }
    }
  ]);
  console.log('\n⏱️  Prep Time Statistics:'.yellow);
  console.log(`  Average: ${Math.round(timeStats[0].avgTime)} minutes`);
  console.log(`  Range: ${timeStats[0].minTime} - ${timeStats[0].maxTime} minutes`);

  console.log('\n' + '='.repeat(50).cyan);
};

// Main seeding function
const seedDatabase = async () => {
  try {
    await connectDB();

    console.log('\n🌱 Starting Database Seeding Process...'.cyan.bold);
    console.log('='.repeat(50).cyan);

    // Ask user if they want to clear existing data
    const args = process.argv.slice(2);
    if (args.includes('--clear')) {
      console.log('\n⚠️  Clearing existing database...'.yellow);
      await clearDatabase();
    }

    // Seed from Spoonacular
    console.log('\n📦 Phase 1: Spoonacular API'.magenta.bold);
    const spoonacularResults = await seedSpoonacular();
    
    // Seed from Edamam
    console.log('\n📦 Phase 2: Edamam API'.magenta.bold);
    const edamamResults = await seedEdamam();

    // Summary
    console.log('\n' + '='.repeat(50).cyan);
    console.log('📋 SEEDING SUMMARY'.cyan.bold);
    console.log('='.repeat(50).cyan);
    
    const totalSaved = spoonacularResults.saved + edamamResults.saved;
    const totalSkipped = spoonacularResults.skipped + edamamResults.skipped;
    const totalErrors = spoonacularResults.errors.length + edamamResults.errors.length;

    console.log(`\n✅ Total Saved: ${totalSaved}`.green.bold);
    console.log(`⏭️  Total Skipped: ${totalSkipped}`.yellow);
    console.log(`❌ Total Errors: ${totalErrors}`.red);

    console.log('\n📊 Source Breakdown:'.cyan);
    console.log(`  Spoonacular: ${spoonacularResults.saved} saved, ${spoonacularResults.skipped} skipped`.green);
    console.log(`  Edamam: ${edamamResults.saved} saved, ${edamamResults.skipped} skipped`.green);

    if (totalErrors > 0) {
      console.log('\n⚠️  Errors encountered:'.red);
      [...spoonacularResults.errors, ...edamamResults.errors].forEach(err => {
        console.log(`  - ${err.query || err.recipe}: ${err.error}`.red);
      });
    }

    // Verify data
    await verifyData();

    // Display statistics
    await displayStats();

    console.log('\n✨ Seeding Complete!'.green.bold);
    
  } catch (error) {
    console.error(`\n❌ Fatal Error: ${error.message}`.red.bold);
    console.error(error.stack);
  } finally {
    await mongoose.connection.close();
    console.log('\n👋 Database connection closed'.cyan);
    process.exit(0);
  }
};

// Run the seeder
seedDatabase();