const mongoose = require('mongoose');

const RecipeSchema = new mongoose.Schema(
  {
    spoonacularId: {
      type: Number,
      required: false,
      unique: true,
      sparse: true, // Allow null values but ensure uniqueness when present
    },
    
    name: {
      type: String,
      required: [true, 'Please add a recipe name'],
      trim: true,
      maxlength: [100, 'Name cannot be more than 100 characters'],
    },
    
    ingredients: [
      {
        name: {
          type: String,
          required: true,
        },
        quantity: {
          type: Number,
          required: true,
        },
        unit: {
          type: String,
          required: true,
        },
      },
    ],
    
    calories: {
      type: Number,
      required: [true, 'Please add calorie information'],
      min: [0, 'Calories cannot be negative'],
    },
    
    macros: {
      protein: {
        type: Number,
        required: true,
        min: 0,
      },
      carbs: {
        type: Number,
        required: true,
        min: 0,
      },
      fats: {
        type: Number,
        required: true,
        min: 0,
      },
    },
    
    cost: {
      type: Number,
      required: [true, 'Please add cost information'],
      min: [0, 'Cost cannot be negative'],
    },
    
    prepTime: {
      type: Number,
      required: [true, 'Please add preparation time'],
      min: [1, 'Prep time must be at least 1 minute'],
    },
    
    cuisine: {
      type: String,
      required: [true, 'Please specify cuisine type'],
      enum: [
        'Indian',
        'Chinese',
        'Italian',
        'Mexican',
        'American',
        'Thai',
        'Japanese',
        'Mediterranean',
        'French',
        'Korean',
        'Other',
      ],
    },
    
    allergens: [
      {
        type: String,
        enum: [
          'Dairy',
          'Eggs',
          'Nuts',
          'Peanuts',
          'Shellfish',
          'Soy',
          'Wheat',
          'Gluten',
          'Fish',
          'None',
        ],
      },
    ],
    
    rating: {
      type: Number,
      default: 0,
      min: [0, 'Rating must be at least 0'],
      max: [5, 'Rating cannot be more than 5'],
    },
    
    instructions: {
      type: String,
      required: false,
    },
    
    imageUrl: {
      type: String,
      required: false,
    },
    
    servings: {
      type: Number,
      default: 1,
      min: 1,
    },
    
    dietType: {
      type: String,
      enum: ['Vegetarian', 'Vegan', 'Non-Vegetarian', 'Pescatarian', 'Keto', 'Paleo'],
      required: false,
    },
  },
  {
    timestamps: true,
  }
);

// Index for faster searching
RecipeSchema.index({ name: 'text', cuisine: 1 });
RecipeSchema.index({ calories: 1, cost: 1 });

module.exports = mongoose.model('Recipe', RecipeSchema);