import { useEffect, useRef, type RefObject } from 'react';
import { createStage } from './createStage';
import { createLineMesh } from './lineMesh';
import { BOARD, type DrawSceneHandle, type DrawSceneOptions } from '../types';

/** Max time (seconds) for one frame. Keeps the drawing from jumping when you come back to the tab */
const MAX_DELTA = 0.1;
/** How often (seconds) the numbers on the panel are updated */
const STATS_INTERVAL = 0.5;
/** Seconds to draw the whole thing at speed 1. Faster speeds divide this */
const SECONDS_AT_SPEED_1 = 20;

/**
 * Makes a Three.js scene on the canvas and draws the lines, a few more every frame.
 *
 * How far the drawing has got changes every frame, so it is in a ref, not in React state.
 *
 * @param canvasRef Canvas to draw on
 * @param options   Lines, look, play state and speed. Each render passes the latest values
 */
export function useDrawScene(
  canvasRef: RefObject<HTMLCanvasElement | null>,
  options: DrawSceneOptions,
): DrawSceneHandle {
  // How far the drawing has got, from 0 to 1
  const progressRef = useRef(0);
  const fpsRef = useRef(0);
  // The draw loop is made only once, so it reads the latest props through a ref
  const optionsRef = useRef(options);
  optionsRef.current = options;

  const handleRef = useRef<DrawSceneHandle>({
    replay: () => {
      progressRef.current = 0;
    },
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }
    const stage = createStage(canvas, BOARD.width, BOARD.height);
    const lines = createLineMesh();
    stage.scene.add(lines.mesh);

    const observer = new ResizeObserver(([entry]) =>
      stage.resize(entry.contentRect.width, entry.contentRect.height),
    );
    observer.observe(canvas);

    let built: { segments: unknown; look: unknown } = { segments: null, look: null };
    let frame = 0;
    let last = performance.now();
    let sinceStats = 0;
    let frames = 0;
    let lastShown = -1;
    const loop = (now: number) => {
      const delta = Math.min((now - last) / 1000, MAX_DELTA);
      last = now;
      const { segments, look, running, speed, onStats } = optionsRef.current;

      // New lines (another shape or iteration) start drawing from the beginning.
      // A new look (colors, thickness) rebuilds the mesh but keeps how far it has got
      if (built.segments !== segments || built.look !== look) {
        if (built.segments !== segments) {
          progressRef.current = 0;
        }
        lines.build(segments, look);
        built = { segments, look };
      }

      if (running) {
        progressRef.current = Math.min(
          progressRef.current + (delta * speed) / SECONDS_AT_SPEED_1,
          1,
        );
      }
      const shown = Math.ceil(progressRef.current * segments.count);
      if (shown !== lastShown) {
        lines.reveal(shown);
        lastShown = shown;
      }

      frames++;
      sinceStats += delta;
      if (sinceStats >= STATS_INTERVAL) {
        fpsRef.current = frames / sinceStats;
        frames = 0;
        sinceStats = 0;
        onStats({ shown, total: segments.count, fps: fpsRef.current });
      }
      stage.render();
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      lines.dispose();
      stage.dispose();
    };
  }, [canvasRef]);

  return handleRef.current;
}
