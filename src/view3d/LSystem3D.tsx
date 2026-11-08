import { useMemo, useRef, useState } from 'react';
import { expand, interpret } from '@/core/lsystem';
import { createRandom } from '@/core/random';
import { FIRST_SEED, PRESETS_3D, type Preset } from '@/data/presets';
import { Workspace } from '@/ui';
import { t } from '@/shared/i18n';
import type { Palette } from '@/shared/palette';
import { useGrammarEditor } from '@/shared/useGrammarEditor';
import { useKeyboardShortcuts } from '@/shared/useKeyboardShortcuts';
import type { DrawSceneHandle, DrawStats, Look } from './types';
import { DrawCanvas } from './components/DrawCanvas';
import { ControlPanel } from './components/ControlPanel';

const FIRST_PRESET = PRESETS_3D[0];
const DEFAULT_SPEED = 5;
/** How much one press of zoom changes the camera distance */
const ZOOM_STEP = 1.25;

/**
 * The 3D screen. It keeps the numbers, play state and display in state, and builds the canvas and panel.
 * The lines are worked out here (text, then turtle) and handed to the canvas, which only draws them.
 */
export function LSystem3D() {
  const sceneRef = useRef<DrawSceneHandle>(null);
  const [preset, setPreset] = useState<Preset>(FIRST_PRESET);
  const [iterations, setIterations] = useState(FIRST_PRESET.iterations);
  const [angle, setAngle] = useState(FIRST_PRESET.grammar.angle);
  const editor = useGrammarEditor(FIRST_PRESET.grammar);
  const [seed, setSeed] = useState(FIRST_SEED);
  const [thickness, setThickness] = useState(1);
  const [palette, setPalette] = useState<Palette>(FIRST_PRESET.palette);
  const [running, setRunning] = useState(true);
  const [autoRotate, setAutoRotate] = useState(true);
  const [speed, setSpeed] = useState(DEFAULT_SPEED);
  const [stats, setStats] = useState<DrawStats>({ shown: 0, total: 0, fps: 0 });

  const drawing = useMemo(() => {
    const grammar = { axiom: editor.axiom, rules: editor.rules, angle, shrink: editor.shrink };
    const result = expand(grammar, iterations, createRandom(seed));
    return { segments: interpret(result.text, grammar), done: result.iterations };
  }, [editor.axiom, editor.rules, editor.shrink, angle, iterations, seed]);

  const look = useMemo<Look>(
    () => ({
      palette,
      colorBy: preset.colorBy,
      width: preset.width,
      thickness,
      shrink: editor.shrink,
    }),
    [palette, preset, thickness, editor.shrink],
  );

  const actions = {
    choosePreset: (next: Preset) => {
      // Each shape starts from its own numbers and colors, so what you see doesn't depend on what was chosen before
      setPreset(next);
      setIterations(next.iterations);
      setAngle(next.grammar.angle);
      editor.reset(next.grammar);
      setPalette(next.palette);
      setRunning(true);
    },
    toggleRunning: () => setRunning((value) => !value),
    toggleRotate: () => setAutoRotate((value) => !value),
    zoomIn: () => sceneRef.current?.zoom(1 / ZOOM_STEP),
    zoomOut: () => sceneRef.current?.zoom(ZOOM_STEP),
    replay: () => {
      sceneRef.current?.replay();
      setRunning(true);
    },
  };

  useKeyboardShortcuts({
    Space: actions.toggleRunning,
    KeyR: actions.replay,
    KeyA: actions.toggleRotate,
    Equal: actions.zoomIn,
    NumpadAdd: actions.zoomIn,
    Minus: actions.zoomOut,
    NumpadSubtract: actions.zoomOut,
    // 1–3 pick a shape
    ...Object.fromEntries(
      PRESETS_3D.map((item, i) => [`Digit${i + 1}`, () => actions.choosePreset(item)]),
    ),
  });

  return (
    <Workspace
      caption={
        <>
          <h2>{t(preset.name)}</h2>
          <p>
            {t(preset.description)}
            {' · '}
            {t({
              ja: `${stats.shown.toLocaleString()} 本の線`,
              en: `${stats.shown.toLocaleString()} lines`,
            })}
          </p>
        </>
      }
      panel={
        <ControlPanel
          presets={PRESETS_3D}
          presetId={preset.id}
          running={running}
          autoRotate={autoRotate}
          speed={speed}
          maxIterations={preset.maxIterations}
          iterations={iterations}
          doneIterations={drawing.done}
          angle={angle}
          axiom={editor.axiom}
          rulesText={editor.rulesText}
          rulesError={editor.error}
          shrink={editor.shrink}
          seed={seed}
          thickness={thickness}
          palette={palette}
          stats={stats}
          onPresetChange={(id) => actions.choosePreset(PRESETS_3D.find((item) => item.id === id)!)}
          onToggleRunning={actions.toggleRunning}
          onReplay={actions.replay}
          onToggleRotate={actions.toggleRotate}
          onZoomIn={actions.zoomIn}
          onZoomOut={actions.zoomOut}
          onSpeedChange={setSpeed}
          onIterationsChange={setIterations}
          onAngleChange={setAngle}
          onAxiomChange={editor.setAxiom}
          onRulesChange={editor.editRules}
          onShrinkChange={editor.setShrink}
          onSeedChange={setSeed}
          onThicknessChange={setThickness}
          onPaletteChange={setPalette}
        />
      }
    >
      <DrawCanvas
        ref={sceneRef}
        segments={drawing.segments}
        look={look}
        running={running}
        autoRotate={autoRotate}
        speed={speed}
        onStats={setStats}
      />
    </Workspace>
  );
}
