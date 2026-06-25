import { useRef, useImperativeHandle, forwardRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';

// Colors: Right (Red), Left (Orange), Top (White), Bottom (Yellow), Front (Green), Back (Blue)
const COLORS = {
  R: '#ef4444', // Red
  L: '#f97316', // Orange
  U: '#ffffff', // White
  D: '#eab308', // Yellow
  F: '#22c55e', // Green
  B: '#3b82f6', // Blue
  Core: '#1e293b' // Dark Gray for inner faces
};

// Get materials function remains the same
const getMaterials = (x: number, y: number, z: number) => {
  return [
    new THREE.MeshStandardMaterial({ color: x === 1 ? COLORS.R : COLORS.Core, roughness: 0.1, metalness: 0.1 }), // Right
    new THREE.MeshStandardMaterial({ color: x === -1 ? COLORS.L : COLORS.Core, roughness: 0.1, metalness: 0.1 }), // Left
    new THREE.MeshStandardMaterial({ color: y === 1 ? COLORS.U : COLORS.Core, roughness: 0.1, metalness: 0.1 }), // Top
    new THREE.MeshStandardMaterial({ color: y === -1 ? COLORS.D : COLORS.Core, roughness: 0.1, metalness: 0.1 }), // Bottom
    new THREE.MeshStandardMaterial({ color: z === 1 ? COLORS.F : COLORS.Core, roughness: 0.1, metalness: 0.1 }), // Front
    new THREE.MeshStandardMaterial({ color: z === -1 ? COLORS.B : COLORS.Core, roughness: 0.1, metalness: 0.1 }), // Back
  ];
};

export interface CubeRef {
  applyMove: (move: string, reverse?: boolean) => void;
  reset: () => void;
  scramble: (moves: string[]) => void;
}

const RubiksCubeModel = forwardRef<CubeRef>((props, ref) => {
  const groupRef = useRef<THREE.Group>(null);
  const cubiesRef = useRef<THREE.Mesh[]>([]);

  const animationQueue = useRef<any[]>([]);
  const currentAnim = useRef<any>(null);

  useFrame((state, delta) => {
    if (currentAnim.current) {
      const anim = currentAnim.current;
      const step = 6 * delta; // speed of rotation (radians per sec)
      anim.currentAngle += step;

      if (anim.currentAngle >= Math.abs(anim.targetAngle)) {
        // Snap to exact
        anim.pivot.rotation.set(0,0,0);
        anim.pivot.rotateOnAxis(anim.axis, anim.targetAngle);
        anim.pivot.updateMatrixWorld();

        anim.activeCubies.forEach((c: THREE.Mesh) => groupRef.current!.attach(c));
        groupRef.current!.remove(anim.pivot);

        currentAnim.current = null;
      } else {
        anim.pivot.rotateOnAxis(anim.axis, anim.targetAngle > 0 ? step : -step);
      }
    } else if (animationQueue.current.length > 0) {
      const nextMove = animationQueue.current.shift();
      executeMoveSetup(nextMove.axis, nextMove.targetAngle, nextMove.condition, nextMove.instant);
    }
  });

  const executeMoveSetup = (axis: THREE.Vector3, targetAngle: number, condition: (m: THREE.Mesh) => boolean, instant: boolean) => {
    const pivot = new THREE.Object3D();
    pivot.rotation.set(0, 0, 0);
    pivot.updateMatrixWorld();
    groupRef.current!.add(pivot);

    const activeCubies = cubiesRef.current.filter(condition);
    activeCubies.forEach(cubie => pivot.attach(cubie));

    if (instant) {
      pivot.rotateOnAxis(axis, targetAngle);
      pivot.updateMatrixWorld();
      activeCubies.forEach(cubie => groupRef.current!.attach(cubie));
      groupRef.current!.remove(pivot);
    } else {
      currentAnim.current = { pivot, axis, targetAngle, currentAngle: 0, activeCubies };
    }
  };

  const applyMove = (move: string, reverse: boolean = false, instant: boolean = false) => {
    if (!groupRef.current || !move) return;
    const face = move[0];
    let modifier = move.length > 1 ? move[1] : '';
    
    // Invert modifier if reverse is true
    if (reverse) {
      if (modifier === "'") modifier = '';
      else if (modifier === '') modifier = "'";
    }

    let angle = -Math.PI / 2; // Default 90 deg clockwise
    if (modifier === "'") angle = Math.PI / 2;
    if (modifier === '2') angle = -Math.PI;

    const axis = new THREE.Vector3();
    let condition = (m: THREE.Mesh) => false;

    // Define slice conditions and rotation axes based on global standard
    if (face === 'R') { axis.set(1, 0, 0); condition = (m) => Math.round(m.position.x) === 1; }
    if (face === 'L') { axis.set(-1, 0, 0); condition = (m) => Math.round(m.position.x) === -1; angle = -angle; } // L is opposite of R
    if (face === 'U') { axis.set(0, 1, 0); condition = (m) => Math.round(m.position.y) === 1; }
    if (face === 'D') { axis.set(0, -1, 0); condition = (m) => Math.round(m.position.y) === -1; angle = -angle; }
    if (face === 'F') { axis.set(0, 0, 1); condition = (m) => Math.round(m.position.z) === 1; }
    if (face === 'B') { axis.set(0, 0, -1); condition = (m) => Math.round(m.position.z) === -1; angle = -angle; }

    animationQueue.current.push({ axis, targetAngle: angle, condition, instant });
  };

  // Setup cubies once
  if (cubiesRef.current.length === 0) {
    for (let x = -1; x <= 1; x++) {
      for (let y = -1; y <= 1; y++) {
        for (let z = -1; z <= 1; z++) {
          const geometry = new THREE.BoxGeometry(0.95, 0.95, 0.95);
          const materials = getMaterials(x, y, z);
          const mesh = new THREE.Mesh(geometry, materials);
          mesh.position.set(x, y, z);
          cubiesRef.current.push(mesh);
        }
      }
    }
  }

  useImperativeHandle(ref, () => ({
    applyMove,
    scramble: (moves: string[]) => {
      moves.forEach(m => applyMove(m));
    },
    reset: () => {
      cubiesRef.current.forEach(mesh => {
        groupRef.current?.remove(mesh);
      });
      cubiesRef.current = [];
      // Re-initialize
      for (let x = -1; x <= 1; x++) {
        for (let y = -1; y <= 1; y++) {
          for (let z = -1; z <= 1; z++) {
            const geometry = new THREE.BoxGeometry(0.95, 0.95, 0.95);
            const materials = getMaterials(x, y, z);
            const mesh = new THREE.Mesh(geometry, materials);
            mesh.position.set(x, y, z);
            cubiesRef.current.push(mesh);
            groupRef.current?.add(mesh);
          }
        }
      }
    }
  }));

  return <group ref={groupRef}>{cubiesRef.current.map((mesh, i) => <primitive key={i} object={mesh} />)}</group>;
});

const Cube3D = forwardRef<CubeRef>((props, ref) => {
  return (
    <div style={{ width: '100%', height: '100%', minHeight: '400px' }}>
      <Canvas camera={{ position: [4, 4, 4], fov: 45 }}>
        <ambientLight intensity={0.7} />
        <directionalLight position={[10, 10, 10]} intensity={1.5} />
        <directionalLight position={[-10, -10, -10]} intensity={0.5} />
        <RubiksCubeModel ref={ref} />
        <OrbitControls enablePan={false} enableZoom={true} minDistance={3} maxDistance={10} />
      </Canvas>
    </div>
  );
});

export default Cube3D;
