const Recipe = require('../models/Recipe');
const mergeSort = require('../algorithms/sorting/mergeSort');
const quickSort = require('../algorithms/sorting/quickSort');
const bubbleSort = require('../algorithms/sorting/bubbleSort');

// @desc    Sort recipes using specified algorithm
// @route   GET /api/algorithms/sort
// @access  Public
exports.sortRecipes = async (req, res) => {
  try {
    const { algorithm = 'merge', key = 'name', order = 'asc' } = req.query;

    // Fetch all recipes
    const recipes = await Recipe.find().lean();

    if (!recipes || recipes.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'No recipes found',
      });
    }

    let result;

    // Execute sorting algorithm
    switch (algorithm.toLowerCase()) {
      case 'merge':
        result = mergeSort(recipes, key, order);
        break;
      case 'quick':
        result = quickSort(recipes, key, order);
        break;
      case 'bubble':
        result = bubbleSort(recipes, key, order);
        break;
      default:
        return res.status(400).json({
          success: false,
          error: 'Invalid algorithm. Use: merge, quick, or bubble',
        });
    }

    res.status(200).json({
      success: true,
      count: result.data.length,
      algorithm: result.algorithm,
      sortKey: key,
      sortOrder: order,
      performance: {
        comparisons: result.comparisons,
        swaps: result.swaps || 'N/A',
        executionTime: `${result.executionTime}ms`,
        timeComplexity: result.timeComplexity,
        spaceComplexity: result.spaceComplexity,
      },
      data: result.data,
    });
  } catch (error) {
    console.error('Sort error:', error);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

// @desc    Compare all sorting algorithms
// @route   GET /api/algorithms/compare
// @access  Public
exports.compareAlgorithms = async (req, res) => {
  try {
    const { key = 'calories', order = 'asc', limit } = req.query;

    // Fetch recipes
    let recipes = await Recipe.find().lean();

    if (!recipes || recipes.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'No recipes found',
      });
    }

    // Limit dataset if specified (useful for testing)
    if (limit) {
      recipes = recipes.slice(0, parseInt(limit));
    }

    // Run all algorithms
    const mergeResult = mergeSort([...recipes], key, order);
    const quickResult = quickSort([...recipes], key, order);
    const bubbleResult = bubbleSort([...recipes], key, order);

    // Compile comparison
    const comparison = {
      datasetSize: recipes.length,
      sortKey: key,
      sortOrder: order,
      algorithms: [
        {
          name: mergeResult.algorithm,
          executionTime: mergeResult.executionTime,
          comparisons: mergeResult.comparisons,
          swaps: mergeResult.swaps || 'N/A',
          timeComplexity: mergeResult.timeComplexity,
          spaceComplexity: mergeResult.spaceComplexity,
        },
        {
          name: quickResult.algorithm,
          executionTime: quickResult.executionTime,
          comparisons: quickResult.comparisons,
          swaps: quickResult.swaps || 'N/A',
          timeComplexity: quickResult.timeComplexity,
          spaceComplexity: quickResult.spaceComplexity,
        },
        {
          name: bubbleResult.algorithm,
          executionTime: bubbleResult.executionTime,
          comparisons: bubbleResult.comparisons,
          swaps: bubbleResult.swaps,
          timeComplexity: bubbleResult.timeComplexity,
          spaceComplexity: bubbleResult.spaceComplexity,
        },
      ],
    };

    // Determine fastest algorithm
    const fastest = comparison.algorithms.reduce((prev, current) => 
      prev.executionTime < current.executionTime ? prev : current
    );

    res.status(200).json({
      success: true,
      comparison,
      fastest: fastest.name,
      note: 'All algorithms produce the same sorted result',
    });
  } catch (error) {
    console.error('Compare error:', error);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

// @desc    Get algorithm information
// @route   GET /api/algorithms/info
// @access  Public
exports.getAlgorithmInfo = async (req, res) => {
  try {
    const algorithms = [
      {
        name: 'Merge Sort',
        description: 'Divide and conquer algorithm that divides the array into halves, sorts them, and merges them back.',
        timeComplexity: {
          best: 'O(n log n)',
          average: 'O(n log n)',
          worst: 'O(n log n)',
        },
        spaceComplexity: 'O(n)',
        stable: true,
        inPlace: false,
        advantages: [
          'Consistent O(n log n) performance',
          'Stable sort',
          'Predictable behavior',
          'Good for large datasets',
        ],
        disadvantages: [
          'Requires extra space',
          'Not in-place',
          'Slower for small datasets',
        ],
      },
      {
        name: 'Quick Sort',
        description: 'Divide and conquer algorithm that selects a pivot and partitions the array around it.',
        timeComplexity: {
          best: 'O(n log n)',
          average: 'O(n log n)',
          worst: 'O(n²)',
        },
        spaceComplexity: 'O(log n)',
        stable: false,
        inPlace: true,
        advantages: [
          'Fast average case',
          'In-place sorting',
          'Cache efficient',
          'Low memory overhead',
        ],
        disadvantages: [
          'Unstable sort',
          'O(n²) worst case',
          'Not suitable for linked lists',
        ],
      },
      {
        name: 'Bubble Sort',
        description: 'Simple comparison-based algorithm that repeatedly swaps adjacent elements if they are in wrong order.',
        timeComplexity: {
          best: 'O(n)',
          average: 'O(n²)',
          worst: 'O(n²)',
        },
        spaceComplexity: 'O(1)',
        stable: true,
        inPlace: true,
        advantages: [
          'Simple to understand',
          'In-place sorting',
          'Stable sort',
          'Minimal space required',
        ],
        disadvantages: [
          'Very slow for large datasets',
          'O(n²) complexity',
          'Not practical for production',
          'Many comparisons and swaps',
        ],
      },
    ];

    res.status(200).json({
      success: true,
      count: algorithms.length,
      data: algorithms,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

module.exports = {
  sortRecipes,
  compareAlgorithms,
  getAlgorithmInfo,
};