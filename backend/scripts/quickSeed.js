const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Recipe = require('../models/Recipe');
const {
  fetchSpoonacularRecipes,
  fetchEdamamRecipes,
  mapSpoonacularToSchema,
  mapEdamamToSchema,
} = require('../utils/apiHelpers');

dotenv.config({ path: '../.env' });

const quickSeed = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ MongoDB Connected');

    // Clear existing recipes (optional)
    if (process.argv.includes('--clear')) {
      await Recipe.deleteMany({});
      console.log('🗑️  Database cleared');
    }

    const queries = ['chicken', 'pasta', 'salad', 'curry', 'pizza'];
    let saved = 0;
    let skipped = 0;

    console.log('\n🌱 Seeding database...\n');

    // Fetch from Spoonacular
    for (const query of queries) {
      const recipes = await fetchSpoonacularRecipes(query, 5);
      const mapped = recipes.map(mapSpoonacularToSchema);

      for (const recipe of mapped) {
        const exists = await Recipe.findOne({ 
          $or: [{ name: recipe.name }, { spoonacularId: recipe.spoonacularId }] 
        });
        
        if (!exists) {
          await Recipe.create(recipe);
          console.log(`✅ ${recipe.name}`);
          saved++;
        } else {
          skipped++;
        }
      }
      await new Promise(r => setTimeout(r, 1000)); // Wait 1s
    }

    // Fetch from Edamam
    for (const query of queries) {
      const hits = await fetchEdamamRecipes(query, 0, 5);
      const mapped = hits.map(mapEdamamToSchema);

      for (const recipe of mapped) {
        const exists = await Recipe.findOne({ name: recipe.name });
        
        if (!exists) {
          await Recipe.create(recipe);
          console.log(`✅ ${recipe.name}`);
          saved++;
        } else {
          skipped++;
        }
      }
      await new Promise(r => setTimeout(r, 1000)); // Wait 1s
    }

    console.log(`\n✨ Seeding Complete!`);
    console.log(`📊 Saved: ${saved} | Skipped: ${skipped}`);
    console.log(`📈 Total Recipes: ${await Recipe.countDocuments()}`);

  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await mongoose.connection.close();
    process.exit(0);
  }
};

quickSeed();