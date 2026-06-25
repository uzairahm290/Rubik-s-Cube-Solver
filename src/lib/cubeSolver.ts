// We are using a mock solver here to prevent Vite build/import errors with older commonjs 'cubejs' libraries.
// In a full implementation, we would use a more modern ES module solver or compile the Kociemba algorithm.

export function solveCube(stateString: string): string[] {
  console.log('Solving state:', stateString);
  // Mock solution for demonstration
  return ["U", "R", "U'", "R'", "U'", "F'", "U", "F"];
}

export function generateScrambleMoves(length: number = 20): string[] {
  const faces = ['U', 'D', 'F', 'B', 'L', 'R'];
  const modifiers = ['', "'", '2'];
  const scramble = [];
  
  let lastFace = '';
  for (let i = 0; i < length; i++) {
    let face = faces[Math.floor(Math.random() * faces.length)];
    while (face === lastFace) {
      face = faces[Math.floor(Math.random() * faces.length)];
    }
    const modifier = modifiers[Math.floor(Math.random() * modifiers.length)];
    scramble.push(face + modifier);
    lastFace = face;
  }
  return scramble;
}
