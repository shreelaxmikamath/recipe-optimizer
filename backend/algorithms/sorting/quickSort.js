/**
 * Quick Sort Algorithm
 * Time Complexity: O(n log n) average, O(n²) worst case
 * Space Complexity: O(log n)
 */

const quickSort = (arr, key = 'name', order = 'asc') => {
  const comparisons = { count: 0 };
  const startTime = Date.now();

  // Create a copy to avoid mutating original array
  const arrCopy = [...arr];
  quickSortRecursive(arrCopy, 0, arrCopy.length - 1, key, order, comparisons);

  const endTime = Date.now();
  const executionTime = endTime - startTime;

  return {
    data: arrCopy,
    algorithm: 'Quick Sort',
    comparisons: comparisons.count,
    executionTime: executionTime,
    timeComplexity: 'O(n log n) avg, O(n²) worst',
    spaceComplexity: 'O(log n)',
  };
};

const quickSortRecursive = (arr, low, high, key, order, comparisons) => {
  if (low < high) {
    const pivotIndex = partition(arr, low, high, key, order, comparisons);
    quickSortRecursive(arr, low, pivotIndex - 1, key, order, comparisons);
    quickSortRecursive(arr, pivotIndex + 1, high, key, order, comparisons);
  }
};

const partition = (arr, low, high, key, order, comparisons) => {
  const pivotValue = getNestedValue(arr[high], key);
  let i = low - 1;

  for (let j = low; j < high; j++) {
    comparisons.count++;

    const currentValue = getNestedValue(arr[j], key);
    const shouldSwap = order === 'asc' 
      ? currentValue <= pivotValue 
      : currentValue >= pivotValue;

    if (shouldSwap) {
      i++;
      [arr[i], arr[j]] = [arr[j], arr[i]]; // Swap
    }
  }

  [arr[i + 1], arr[high]] = [arr[high], arr[i + 1]]; // Swap pivot
  return i + 1;
};

const getNestedValue = (obj, key) => {
  if (key.includes('.')) {
    const keys = key.split('.');
    return keys.reduce((acc, k) => acc && acc[k], obj);
  }
  return obj[key];
};

module.exports = quickSort;