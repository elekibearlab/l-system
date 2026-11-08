import type { Segments } from '@/core/lsystem';
import type { Palette } from '@/shared/palette';

/** Height of the biggest side of the drawing in world units. The camera is set for this size */
export const DRAWING_SIZE = 90;

/** Numbers shown on screen. Sent a few times a second, not every frame, so React doesn't re-render all the time */
export type DrawStats = {
  /** Lines shown so far */
  shown: number;
  /** Lines in the whole drawing */
  total: number;
  /** Frames drawn per second */
  fps: number;
};

/** Everything that decides how the lines are colored and how thick they are. A new object means the instances are built again */
export type Look = {
  palette: Palette;
  colorBy: 'depth' | 'order';
  /** Trunk thickness as a share of one line's length */
  width: number;
  /** Multiplies the width. From the slider */
  thickness: number;
  /** Branch shrink factor, which thins the branches the same way as it shortens them */
  shrink: number;
};

/** Lets other code control the scene. Passed to LSystem3D through a React ref */
export type DrawSceneHandle = {
  /** Draws the lines again from the first one */
  replay: () => void;
  /** Moves the camera closer (scale < 1) or farther away (scale > 1) */
  zoom: (scale: number) => void;
};

export type DrawSceneOptions = {
  segments: Segments;
  look: Look;
  /** Whether lines keep appearing */
  running: boolean;
  /** 1–10. How fast the drawing grows; the whole drawing takes 20 / speed seconds */
  speed: number;
  /** The camera turns around the drawing by itself */
  autoRotate: boolean;
  onStats: (stats: DrawStats) => void;
};
