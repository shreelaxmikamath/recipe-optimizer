const Recipe = require('../models/Recipe');
const mergeSort = require('../algorithms/sorting/mergeSort');
const quickSort = require('../algorithms/sorting/quickSort');
const bubbleSort = require('../algorithms/sorting/bubbleSort');
const { binarySearchRange, binarySearchExact, linearSearchRange } = require('../algorithms/searching/binarySearch');

// @desc    Sort recipes using specified algorithm
// @route   GET /api/algorithms/sort
// @access  Public
const sortRecipes = async (req, res) => {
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
const compareAlgorithms = async (req, res) => {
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
const getAlgorithmInfo = async (req, res) => {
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
const { performance } = require('perf_hooks');

/**
 * Helper: binary search leftmost index >= target
 * returns { index, comparisons }
 */
function binarySearchLeft(arr, key, target) {
  let lo = 0, hi = arr.length - 1, idx = arr.length;
  let comparisons = 0;
  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2);
    comparisons++;
    const val = arr[mid][key];
    if (val >= target) {
      idx = mid;
      hi = mid - 1;
    } else {
      lo = mid + 1;
    }
  }
  return { index: idx, comparisons };
}

/**
 * Helper: binary search rightmost index <= target
 * returns { index, comparisons }
 */
function binarySearchRight(arr, key, target) {
  let lo = 0, hi = arr.length - 1, idx = -1;
  let comparisons = 0;
  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2);
    comparisons++;
    const val = arr[mid][key];
    if (val <= target) {
      idx = mid;
      lo = mid + 1;
    } else {
      hi = mid - 1;
    }
  }
  return { index: idx, comparisons };
}

/**
 * Linear range search: checks each item, counts comparisons
 * returns { results, comparisons }
 */
function linearSearchRangeSync(arr, key, minVal, maxVal) {
  const results = [];
  let comparisons = 0;
  for (let i = 0; i < arr.length; i++) {
    comparisons++;
    const v = arr[i][key];
    // treat undefined as non-matching
    if (v === undefined || v === null) continue;
    if (v >= minVal && v <= maxVal) results.push(arr[i]);
  }
  return { results, comparisons };
}

/**
 * @desc    Search recipes using binary (range) or linear (range) search
 * @route   GET /api/algorithms/search
 * @query   algorithm=binary|linear, key=..., min=number, max=number
 */
const searchRecipes = async (req, res) => {
  try {
    const { algorithm = 'linear', key = 'calories', min, max } = req.query;

    if (min === undefined || max === undefined) {
      return res.status(400).json({ success: false, error: 'Please provide min and max query params' });
    }

    const minVal = Number(min);
    const maxVal = Number(max);
    if (Number.isNaN(minVal) || Number.isNaN(maxVal)) {
      return res.status(400).json({ success: false, error: 'min and max must be numeric' });
    }

    let recipes = await Recipe.find().lean();
    if (!recipes || recipes.length === 0) {
      return res.status(404).json({ success: false, error: 'No recipes found' });
    }

    // ensure numeric values on key for comparisons - if some items have strings, coerce where possible
    // For binary search we must sort by numeric key ascending
    if (algorithm === 'binary') {
      recipes = recipes
        .filter(r => r[key] !== undefined && r[key] !== null && !Number.isNaN(Number(r[key])))
        .map(r => ({ ...r, [key]: Number(r[key]) }))
        .sort((a, b) => (a[key] - b[key]));
    } else {
      // for linear keep original but coerce numeric when comparing
      recipes = recipes.map(r => {
        if (r[key] !== undefined && r[key] !== null && !Number.isNaN(Number(r[key]))) {
          return { ...r, [key]: Number(r[key]) };
        }
        return r;
      });
    }

    let data = [];
    let comparisons = 0;
    const start = performance.now();

    if (algorithm === 'binary') {
      const left = binarySearchLeft(recipes, key, minVal);
      const right = binarySearchRight(recipes, key, maxVal);
      comparisons = (left.comparisons || 0) + (right.comparisons || 0);

      const leftIdx = left.index;
      const rightIdx = right.index;

      if (leftIdx <= rightIdx) {
        data = recipes.slice(leftIdx, rightIdx + 1);
      } else {
        data = [];
      }

      const end = performance.now();
      return res.status(200).json({
        success: true,
        count: data.length,
        algorithm: 'Binary Search (Range)',
        searchKey: key,
        range: { min: minVal, max: maxVal },
        performance: {
          comparisons,
          executionTime: `${(end - start).toFixed(3)}ms`,
          timeComplexity: 'O(log n)',
          spaceComplexity: 'O(1)',
        },
        data,
      });
    }

    // linear
    const linear = linearSearchRangeSync(recipes, key, minVal, maxVal);
    comparisons = linear.comparisons;
    data = linear.results;
    const end = performance.now();

    return res.status(200).json({
      success: true,
      count: data.length,
      algorithm: 'Linear Search (Range)',
      searchKey: key,
      range: { min: minVal, max: maxVal },
      performance: {
        comparisons,
        executionTime: `${(end - start).toFixed(3)}ms`,
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(1)',
      },
      data,
    });
  } catch (error) {
    console.error('Search error:', error);
    return res.status(500).json({ success: false, error: error.message });
  }
};

/**
 * @desc    Compare search algorithms (binary vs linear) for a given range
 * @route   GET /api/algorithms/search-compare
 * @query   key=..., min=number, max=number
 */
const compareSearchAlgorithms = async (req, res) => {
  try {
    const { key = 'calories', min, max } = req.query;

    if (min === undefined || max === undefined) {
      return res.status(400).json({ success: false, error: 'Please provide min and max query params' });
    }

    const minVal = Number(min);
    const maxVal = Number(max);
    if (Number.isNaN(minVal) || Number.isNaN(maxVal)) {
      return res.status(400).json({ success: false, error: 'min and max must be numeric' });
    }

    let recipes = await Recipe.find().lean();
    if (!recipes || recipes.length === 0) {
      return res.status(404).json({ success: false, error: 'No recipes found' });
    }

    // Prepare data: coerce numeric where possible
    const numericFiltered = recipes
      .filter(r => r[key] !== undefined && r[key] !== null && !Number.isNaN(Number(r[key])))
      .map(r => ({ ...r, [key]: Number(r[key]) }));

    const datasetSize = recipes.length;

    // Linear
    const startLinear = performance.now();
    const linear = linearSearchRangeSync(numericFiltered, key, minVal, maxVal);
    const endLinear = performance.now();
    const linearTime = endLinear - startLinear;

    // Binary: operate on sorted numericFiltered
    const sorted = [...numericFiltered].sort((a, b) => a[key] - b[key]);
    const startBinary = performance.now();
    const left = binarySearchLeft(sorted, key, minVal);
    const right = binarySearchRight(sorted, key, maxVal);
    const binaryComparisons = (left.comparisons || 0) + (right.comparisons || 0);
    let binaryResults = [];
    if (left.index <= right.index) binaryResults = sorted.slice(left.index, right.index + 1);
    const endBinary = performance.now();
    const binaryTime = endBinary - startBinary;

    const comparison = {
      datasetSize,
      searchKey: key,
      range: { min: minVal, max: maxVal },
      resultsFound: linear.results ? linear.results.length : 0,
      algorithms: [
        {
          name: 'Binary Search (Range)',
          executionTime: Number(binaryTime.toFixed(3)),
          comparisons: binaryComparisons,
          timeComplexity: 'O(log n)',
        },
        {
          name: 'Linear Search (Range)',
          executionTime: Number(linearTime.toFixed(3)),
          comparisons: linear.comparisons,
          timeComplexity: 'O(n)',
        },
      ],
    };

    const binExec = binaryTime || 0.000001; // avoid div by zero
    const linExec = linearTime || 0.000001;
    const speedup = linExec / binExec;
    const fastest = speedup > 1 ? 'Binary Search (Range)' : 'Linear Search (Range)';

    return res.status(200).json({
      success: true,
      comparison,
      fastest,
      speedup: `${speedup.toFixed(2)}x faster`,
    });
  } catch (error) {
    console.error('Compare search error:', error);
    return res.status(500).json({ success: false, error: error.message });
  }
};
module.exports = {
  sortRecipes,
  compareAlgorithms,
  getAlgorithmInfo,
  searchRecipes,
  compareSearchAlgorithms,
};