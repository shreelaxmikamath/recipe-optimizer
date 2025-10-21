/**
 * Binary Search Algorithm
 * Time Complexity: O(log n)
 * Space Complexity: O(1)
 * Note: Array must be sorted before binary search
 */

const mergeSort = require('../sorting/mergeSort');

/**
 * Find all recipes within a range using binary search
 * @param {Array} arr - Array of recipes
 * @param {String} key - Property to search on (calories, cost, etc.)
 * @param {Number} min - Minimum value (inclusive)
 * @param {Number} max - Maximum value (inclusive)
 * @returns {Object} - Search results with performance metrics
 */
const binarySearchRange = (arr, key, min, max) => {
  const comparisons = { count: 0 };
  const startTime = Date.now();

  // Sort array first using merge sort
  const sortResult = mergeSort(arr, key, 'asc');
  const sortedArray = sortResult.data;

  // Find lower bound (first element >= min)
  const lowerIndex = findLowerBound(sortedArray, key, min, comparisons);
  
  // Find upper bound (last element <= max)
  const upperIndex = findUpperBound(sortedArray, key, max, comparisons);

  // Extract results
  const results = lowerIndex <= upperIndex 
    ? sortedArray.slice(lowerIndex, upperIndex + 1)
    : [];

  const endTime = Date.now();
  const executionTime = endTime - startTime;

  return {
    data: results,
    algorithm: 'Binary Search (Range)',
    searchKey: key,
    range: { min, max },
    comparisons: comparisons.count,
    executionTime: executionTime,
    timeComplexity: 'O(log n)',
    spaceComplexity: 'O(1)',
    resultsFound: results.length,
  };
};

/**
 * Find exact value using binary search
 * @param {Array} arr - Sorted array
 * @param {String} key - Property to search
 * @param {Number} target - Target value
 * @returns {Object} - Search result
 */
const binarySearchExact = (arr, key, target) => {
  const comparisons = { count: 0 };
  const startTime = Date.now();

  // Sort array first
  const sortResult = mergeSort(arr, key, 'asc');
  const sortedArray = sortResult.data;

  let left = 0;
  let right = sortedArray.length - 1;
  let foundIndex = -1;

  while (left <= right) {
    comparisons.count++;
    const mid = Math.floor((left + right) / 2);
    const midValue = getNestedValue(sortedArray[mid], key);

    if (midValue === target) {
      foundIndex = mid;
      break;
    } else if (midValue < target) {
      left = mid + 1;
    } else {
      right = mid - 1;
    }
  }

  const endTime = Date.now();
  const executionTime = endTime - startTime;

  return {
    data: foundIndex !== -1 ? sortedArray[foundIndex] : null,
    algorithm: 'Binary Search (Exact)',
    searchKey: key,
    target: target,
    comparisons: comparisons.count,
    executionTime: executionTime,
    timeComplexity: 'O(log n)',
    found: foundIndex !== -1,
    index: foundIndex,
  };
};

/**
 * Find lower bound (first element >= target)
 */
const findLowerBound = (arr, key, target, comparisons) => {
  let left = 0;
  let right = arr.length - 1;
  let result = arr.length;

  while (left <= right) {
    comparisons.count++;
    const mid = Math.floor((left + right) / 2);
    const midValue = getNestedValue(arr[mid], key);

    if (midValue >= target) {
      result = mid;
      right = mid - 1;
    } else {
      left = mid + 1;
    }
  }

  return result;
};

/**
 * Find upper bound (last element <= target)
 */
const findUpperBound = (arr, key, target, comparisons) => {
  let left = 0;
  let right = arr.length - 1;
  let result = -1;

  while (left <= right) {
    comparisons.count++;
    const mid = Math.floor((left + right) / 2);
    const midValue = getNestedValue(arr[mid], key);

    if (midValue <= target) {
      result = mid;
      left = mid + 1;
    } else {
      right = mid - 1;
    }
  }

  return result;
};

/**
 * Get nested property value
 */
const getNestedValue = (obj, key) => {
  if (key.includes('.')) {
    const keys = key.split('.');
    return keys.reduce((acc, k) => acc && acc[k], obj);
  }
  return obj[key];
};

/**
 * Linear search for comparison (fallback)
 */
const linearSearchRange = (arr, key, min, max) => {
  const comparisons = { count: 0 };
  const startTime = Date.now();

  const results = arr.filter(item => {
    comparisons.count++;
    const value = getNestedValue(item, key);
    return value >= min && value <= max;
  });

  const endTime = Date.now();
  const executionTime = endTime - startTime;

  return {
    data: results,
    algorithm: 'Linear Search (Range)',
    searchKey: key,
    range: { min, max },
    comparisons: comparisons.count,
    executionTime: executionTime,
    timeComplexity: 'O(n)',
    resultsFound: results.length,
  };
};

module.exports = {
  binarySearchRange,
  binarySearchExact,
  linearSearchRange,
};