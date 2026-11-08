import type { Segments } from '@/core/lsystem';
import type { Palette } from '@/shared/palette';

/** Size of the board in world units. 16:9, the same shape as the video */
export const BOARD = { width: 320, height: 180 } as const;

/** Numbers shown on screen. Sent a few times a second, not every frame, so React doesn't re-render all the time */
export type DrawStats = {
  /** Lines shown so far */
  shown: number;
  /** Lines in the whole drawing */
  total: number;
  /** Frames drawn per second */
  fps: number;
};

/** Everything that decides how the lines are colored and how thick they are. A new object means the mesh is built again */
export type Look = {
  palette: Palette;
  colorBy: 'depth' | 'order';
  /** Trunk thickness as a share of one line's length. 0 draws hairlines */
  width: number;
  /** Multiplies the width. From the slider */
  thickness: number;
  /** Branch shrink factor, which thins the branches the same way as it shortens them */
  shrink: number;
};

/** Lets other code control the scene. Passed to LSystem2D through a React ref */
export type DrawSceneHandle = {
  /** Draws the lines again from the first one */
  replay: () => void;
};

export type DrawSceneOptions = {
  segments: Segments;
  look: Look;
  /** Whether lines keep appearing */
  running: boolean;
  /** 1–10. How fast the drawing grows; the whole drawing takes 20 / speed seconds */
  speed: number;
  onStats: (stats: DrawStats) => void;
};
