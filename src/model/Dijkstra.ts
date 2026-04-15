export function calculatePath(
  matrix: number[][],
  startNode: number,
  endNode: number,
) {
  const nodesLength = matrix[0].length;
  const visitedNodes = Array(nodesLength).fill(false);
  const distance = Array(nodesLength).fill(Infinity);
  const prevNodes = Array(nodesLength).fill(null);

  distance[startNode] = 0;
  let currentNode: number | null = startNode;

  while (currentNode !== null) {
    visitedNodes[currentNode] = true;

    // Update Distance Calculations
    for (let i = 0; i < nodesLength; i++) {
      const item = matrix[currentNode][i];

      if (item !== Infinity && i !== currentNode) {
        const sum = distance[currentNode] + item;

        if (distance[i] > sum) {
          distance[i] = sum;
          prevNodes[i] = currentNode;
        }
      }
    }

    // Select Next Node
    currentNode = null;
    let min = Infinity;
    for (let i = 0; i < nodesLength; i++) {
      const item = distance[i];
      if (!visitedNodes[i] && i !== currentNode && item < min) {
        min = item;
        currentNode = i;
      }
    }
  }

  // Reconstruct Path
  let curr = endNode;
  const path = [];

  while (curr !== null) {
    path.unshift(curr);

    curr = prevNodes[curr];
  }
  
  return path;
}
