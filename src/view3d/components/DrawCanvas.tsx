import { useImperativeHandle, useRef, type Ref } from 'react';
import { useDrawScene } from '../scene/useDrawScene';
import type { DrawSceneHandle, DrawSceneOptions } from '../types';
import styles from './styles.module.css';

type Props = DrawSceneOptions & {
  ref: Ref<DrawSceneHandle>;
};

/**
 * Canvas for the 3D drawing. It fills its parent. Dragging turns the camera.
 *
 * @param props.ref      Gets commands: draw again from the first line, zoom
 * @param props.segments Lines to draw
 * @param props.look     Colors and thickness
 * @param props.running  Whether lines keep appearing
 * @param props.speed    How fast the drawing grows
 * @param props.autoRotate Whether the camera turns by itself
 * @param props.onStats  Gets the line count and frame rate
 */
export function DrawCanvas({ ref, ...options }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const handle = useDrawScene(canvasRef, options);
  useImperativeHandle(ref, () => handle, [handle]);
  return <canvas ref={canvasRef} className={styles.canvas} />;
}
