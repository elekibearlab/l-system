import {
  Color,
  CylinderGeometry,
  InstancedMesh,
  Matrix4,
  MeshStandardMaterial,
  Object3D,
  Quaternion,
  SRGBColorSpace,
  Vector3,
} from 'three';
import { bounds, MAX_SEGMENTS, type Segments } from '@/core/lsystem';
import { paletteTable, TABLE_SIZE, tableIndex } from '@/shared/palette';
import { DRAWING_SIZE, type Look } from '../types';

/** Thinnest a line gets (world units), so a hairline curve is still visible */
const MIN_RADIUS = 0.18;
/** Each branch level is this much thinner than the one before */
const TAPER = 0.8;
/** Sides of a line. 6 is enough to look round when the lines are thin */
const SIDES = 6;

const UP = new Vector3(0, 1, 0);

/**
 * All lines as one InstancedMesh: each segment is a cylinder, drawn in the order the turtle drew it,
 * so showing the first n segments is just a smaller `count`.
 */
export type LineInstances = {
  mesh: InstancedMesh;
  /** Writes the lines into the instances. Call it when the segments or the look change */
  build: (segments: Segments, look: Look) => void;
  /** Shows only the first `count` segments */
  reveal: (count: number) => void;
  dispose: () => void;
};

export function createLineInstances(): LineInstances {
  // A unit cylinder along y. Each instance stretches it to the length of its line
  const geometry = new CylinderGeometry(1, 1, 1, SIDES, 1, true);
  const material = new MeshStandardMaterial({ roughness: 0.5, metalness: 0.05 });
  const mesh = new InstancedMesh(geometry, material, MAX_SEGMENTS);
  mesh.count = 0;
  mesh.frustumCulled = false;

  const placer = new Object3D();
  const direction = new Vector3();
  const rotation = new Quaternion();
  const matrix = new Matrix4();
  const color = new Color();

  return {
    mesh,
    build: (segments, look) => {
      const box = bounds(segments);
      const size = Math.max(
        box.max[0] - box.min[0],
        box.max[1] - box.min[1],
        box.max[2] - box.min[2],
        1e-6,
      );
      const scale = DRAWING_SIZE / size;
      const center = box.min.map((value, axis) => (value + box.max[axis]) / 2);
      const srgb = paletteTable(look.palette);
      const table = Array.from({ length: TABLE_SIZE }, (_, i) =>
        new Color().setRGB(
          srgb[i * 3] / 255,
          srgb[i * 3 + 1] / 255,
          srgb[i * 3 + 2] / 255,
          SRGBColorSpace,
        ),
      );

      for (let i = 0; i < segments.count; i++) {
        const a = [0, 1, 2].map((axis) => (segments.from[i * 3 + axis] - center[axis]) * scale);
        const b = [0, 1, 2].map((axis) => (segments.to[i * 3 + axis] - center[axis]) * scale);
        direction.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
        const length = direction.length() || 1e-6;
        direction.divideScalar(length);
        const depth = segments.depth[i];
        const radius = Math.max(
          MIN_RADIUS,
          scale * look.shrink ** depth * look.width * look.thickness * 0.5 * TAPER ** depth,
        );
        placer.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
        placer.quaternion.copy(rotation.setFromUnitVectors(UP, direction));
        placer.scale.set(radius, length, radius);
        placer.updateMatrix();
        mesh.setMatrixAt(i, matrix.copy(placer.matrix));

        const t =
          look.colorBy === 'depth'
            ? depth / Math.max(segments.maxDepth, 1)
            : i / Math.max(segments.count - 1, 1);
        mesh.setColorAt(i, color.copy(table[tableIndex(t)]));
      }
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) {
        mesh.instanceColor.needsUpdate = true;
      }
    },
    reveal: (count) => {
      mesh.count = count;
    },
    dispose: () => {
      mesh.dispose();
      geometry.dispose();
      material.dispose();
    },
  };
}
