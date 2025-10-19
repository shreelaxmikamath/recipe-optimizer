const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: [true, 'Please add a username'],
      unique: true,
      trim: true,
      minlength: [3, 'Username must be at least 3 characters'],
      maxlength: [30, 'Username cannot exceed 30 characters'],
    },
    
    email: {
      type: String,
      required: [true, 'Please add an email'],
      unique: true,
      lowercase: true,
      match: [
        /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
        'Please add a valid email',
      ],
    },
    
    savedPlans: [
      {
        planName: {
          type: String,
          required: true,
        },
        recipes: [
          {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Recipe',
          },
        ],
        totalCalories: {
          type: Number,
          default: 0,
        },
        totalCost: {
          type: Number,
          default: 0,
        },
        createdAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],
    
    favoriteRecipes: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Recipe',
      },
    ],
    
    dietaryPreferences: {
      type: [String],
      enum: ['Vegetarian', 'Vegan', 'Non-Vegetarian', 'Pescatarian', 'Keto', 'Paleo'],
      default: [],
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
        ],
      },
    ],
    
    calorieGoal: {
      type: Number,
      min: 0,
      default: 2000,
    },
    
    budgetLimit: {
      type: Number,
      min: 0,
      default: 500,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('User', UserSchema);