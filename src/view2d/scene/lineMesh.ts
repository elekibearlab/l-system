import {
  BufferAttribute,
  BufferGeometry,
  Color,
  Mesh,
  MeshBasicMaterial,
  SRGBColorSpace,
} from 'three';
import { bounds, MAX_SEGMENTS, type Segments } from '@/core/lsystem';
import { type Palette, paletteTable, tableIndex } from '@/shared/palette';
import { BOARD, type Look } from '../types';

/** The drawing fills this share of the board, so it stays clear of the caption and the edges */
const FILL = 0.9;
/** Thinnest a line gets (world units), so hairline curves are still visible */
const MIN_HALF_WIDTH = 0.28;
/** Each branch level is this much thinner than the one before */
const TAPER = 0.8;

/**
 * All lines as one mesh: each segment is a flat quad, drawn in the order the turtle drew it,
 * so showing the first n segments is just a shorter draw range.
 * Memory for the most segments is reserved once.
 */
export type LineMesh = {
  mesh: Mesh;
  /** Writes the lines into the buffers. Call it when the segments or the look change */
  build: (segments: Segments, look: Look) => void;
  /** Shows only the first `count` segments */
  reveal: (count: number) => void;
  dispose: () => void;
};

/** Vertex colors are read as linear, so convert a palette from sRGB once */
function linearTable(palette: Palette): Color[] {
  const srgb = paletteTable(palette);
  return Array.from({ length: srgb.length / 3 }, (_, i) =>
    new Color().setRGB(
      srgb[i * 3] / 255,
      srgb[i * 3 + 1] / 255,
      srgb[i * 3 + 2] / 255,
      SRGBColorSpace,
    ),
  );
}

export function createLineMesh(): LineMesh {
  const positions = new Float32Array(MAX_SEGMENTS * 4 * 3);
  const colors = new Float32Array(MAX_SEGMENTS * 4 * 3);
  // Two triangles per quad. The pattern is the same for every quad, so it is written once
  const indices = new Uint32Array(MAX_SEGMENTS * 6);
  for (let i = 0; i < MAX_SEGMENTS; i++) {
    const v = i * 4;
    indices.set([v, v + 1, v + 2, v + 2, v + 1, v + 3], i * 6);
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(positions, 3));
  geometry.setAttribute('color', new BufferAttribute(colors, 3));
  geometry.setIndex(new BufferAttribute(indices, 1));
  geometry.setDrawRange(0, 0);
  const material = new MeshBasicMaterial({ vertexColors: true });
  const mesh = new Mesh(geometry, material);
  // The bounding sphere would be empty at first and the mesh would be culled
  mesh.frustumCulled = false;

  return {
    mesh,
    build: (segments, look) => {
      const box = bounds(segments);
      const width = Math.max(box.max[0] - box.min[0], 1e-6);
      const height = Math.max(box.max[1] - box.min[1], 1e-6);
      const scale = Math.min((BOARD.width * FILL) / width, (BOARD.height * FILL) / height);
      const cx = (box.min[0] + box.max[0]) / 2;
      const cy = (box.min[1] + box.max[1]) / 2;
      const table = linearTable(look.palette);

      for (let i = 0; i < segments.count; i++) {
        const ax = (segments.from[i * 3] - cx) * scale;
        const ay = (segments.from[i * 3 + 1] - cy) * scale;
        const bx = (segments.to[i * 3] - cx) * scale;
        const by = (segments.to[i * 3 + 1] - cy) * scale;
        const depth = segments.depth[i];
        const half = Math.max(
          MIN_HALF_WIDTH,
          scale * look.shrink ** depth * look.width * look.thickness * 0.5 * TAPER ** depth,
        );
        const size = Math.hypot(bx - ax, by - ay) || 1;
        // Unit vector at right angles to the line, to give it width
        const nx = (-(by - ay) / size) * half;
        const ny = ((bx - ax) / size) * half;
        positions.set(
          [ax + nx, ay + ny, 0, ax - nx, ay - ny, 0, bx + nx, by + ny, 0, bx - nx, by - ny, 0],
          i * 12,
        );

        const t =
          look.colorBy === 'depth'
            ? depth / Math.max(segments.maxDepth, 1)
            : i / Math.max(segments.count - 1, 1);
        const color = table[tableIndex(t)];
        for (let corner = 0; corner < 4; corner++) {
          colors.set([color.r, color.g, color.b], i * 12 + corner * 3);
        }
      }
      geometry.attributes.position.needsUpdate = true;
      geometry.attributes.color.needsUpdate = true;
    },
    reveal: (count) => geometry.setDrawRange(0, count * 6),
    dispose: () => {
      geometry.dispose();
      material.dispose();
    },
  };
}
