/**
 * Bubble Sort Algorithm
 * Time Complexity: O(n²)
 * Space Complexity: O(1)
 */

const bubbleSort = (arr, key = 'name', order = 'asc') => {
  const comparisons = { count: 0 };
  const swaps = { count: 0 };
  const startTime = Date.now();

  // Create a copy to avoid mutating original array
  const arrCopy = [...arr];
  const n = arrCopy.length;

  for (let i = 0; i < n - 1; i++) {
    let swapped = false;

    for (let j = 0; j < n - i - 1; j++) {
      comparisons.count++;

      const currentValue = getNestedValue(arrCopy[j], key);
      const nextValue = getNestedValue(arrCopy[j + 1], key);

      const shouldSwap = order === 'asc' 
        ? currentValue > nextValue 
        : currentValue < nextValue;

      if (shouldSwap) {
        [arrCopy[j], arrCopy[j + 1]] = [arrCopy[j + 1], arrCopy[j]];
        swaps.count++;
        swapped = true;
      }
    }

    // If no swaps were made, array is already sorted
    if (!swapped) break;
  }

  const endTime = Date.now();
  const executionTime = endTime - startTime;

  return {
    data: arrCopy,
    algorithm: 'Bubble Sort',
    comparisons: comparisons.count,
    swaps: swaps.count,
    executionTime: executionTime,
    timeComplexity: 'O(n²)',
    spaceComplexity: 'O(1)',
  };
};

const getNestedValue = (obj, key) => {
  if (key.includes('.')) {
    const keys = key.split('.');
    return keys.reduce((acc, k) => acc && acc[k], obj);
  }
  return obj[key];
};

module.exports = bubbleSort;