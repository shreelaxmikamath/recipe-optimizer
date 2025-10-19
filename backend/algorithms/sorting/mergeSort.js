/**
 * Merge Sort Algorithm
 * Time Complexity: O(n log n)
 * Space Complexity: O(n)
 */

const mergeSort = (arr, key = 'name', order = 'asc') => {
  const comparisons = { count: 0 };
  const startTime = Date.now();

  const sorted = mergeSortRecursive(arr, key, order, comparisons);

  const endTime = Date.now();
  const executionTime = endTime - startTime;

  return {
    data: sorted,
    algorithm: 'Merge Sort',
    comparisons: comparisons.count,
    executionTime: executionTime,
    timeComplexity: 'O(n log n)',
    spaceComplexity: 'O(n)',
  };
};

const mergeSortRecursive = (arr, key, order, comparisons) => {
  if (arr.length <= 1) {
    return arr;
  }

  const mid = Math.floor(arr.length / 2);
  const left = mergeSortRecursive(arr.slice(0, mid), key, order, comparisons);
  const right = mergeSortRecursive(arr.slice(mid), key, order, comparisons);

  return merge(left, right, key, order, comparisons);
};

const merge = (left, right, key, order, comparisons) => {
  const result = [];
  let leftIndex = 0;
  let rightIndex = 0;

  while (leftIndex < left.length && rightIndex < right.length) {
    comparisons.count++;

    const leftValue = getNestedValue(left[leftIndex], key);
    const rightValue = getNestedValue(right[rightIndex], key);

    const shouldTakeLeft = order === 'asc' 
      ? leftValue <= rightValue 
      : leftValue >= rightValue;

    if (shouldTakeLeft) {
      result.push(left[leftIndex]);
      leftIndex++;
    } else {
      result.push(right[rightIndex]);
      rightIndex++;
    }
  }

  return result.concat(left.slice(leftIndex)).concat(right.slice(rightIndex));
};

const getNestedValue = (obj, key) => {
  if (key.includes('.')) {
    const keys = key.split('.');
    return keys.reduce((acc, k) => acc && acc[k], obj);
  }
  return obj[key];
};

module.exports = mergeSort;