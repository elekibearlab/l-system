import type { Preset } from '@/data/presets';
import { Button, ButtonGrid, ButtonRow, Section, Select, Slider, Stats } from '@/ui';
import { t } from '@/shared/i18n';
import { PALETTES, type Palette } from '@/shared/palette';
import type { DrawStats } from '../types';

type Props = {
  presets: Preset[];
  presetId: string;
  running: boolean;
  autoRotate: boolean;
  /** How fast the drawing grows */
  speed: number;
  maxIterations: number;
  /** Rounds asked for, and rounds really done (fewer when the text got too long) */
  iterations: number;
  doneIterations: number;
  angle: number;
  seed: number;
  thickness: number;
  palette: Palette;
  stats: DrawStats;
  onPresetChange: (id: string) => void;
  onToggleRunning: () => void;
  onReplay: () => void;
  onToggleRotate: () => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onSpeedChange: (speed: number) => void;
  onIterationsChange: (iterations: number) => void;
  onAngleChange: (angle: number) => void;
  onSeedChange: (seed: number) => void;
  onThicknessChange: (thickness: number) => void;
  onPaletteChange: (palette: Palette) => void;
};

/**
 * The control panel on the right. From the top: "Playback", "Shapes", "Numbers", "Display".
 *
 * @param props.presets            Shapes to choose from
 * @param props.presetId           Selected shape
 * @param props.running            Whether lines keep appearing
 * @param props.autoRotate         Whether the camera turns by itself
 * @param props.speed              How fast the drawing grows
 * @param props.maxIterations      Most rounds this shape allows
 * @param props.iterations         Rounds asked for
 * @param props.doneIterations     Rounds really done
 * @param props.angle              Turning angle (degrees)
 * @param props.seed               Seed for rules that pick at random
 * @param props.thickness          Multiplies the line width
 * @param props.palette            Colors
 * @param props.stats              Line counts and frame rate
 * @param props.onPresetChange     Changes the shape
 * @param props.onToggleRunning    Plays or stops
 * @param props.onReplay           Draws again from the first line
 * @param props.onToggleRotate     Turns auto rotation on or off
 * @param props.onZoomIn           Moves the camera closer
 * @param props.onZoomOut          Moves the camera away
 * @param props.onSpeedChange      Changes the speed
 * @param props.onIterationsChange Changes the rounds
 * @param props.onAngleChange      Changes the angle
 * @param props.onSeedChange       Changes the seed
 * @param props.onThicknessChange  Changes the width
 * @param props.onPaletteChange    Changes the colors
 */
export function ControlPanel(props: Props) {
  return (
    <>
      <Section title={t({ ja: '再生', en: 'Playback' })}>
        <ButtonRow>
          <Button onClick={props.onToggleRunning} active={props.running} title="Space">
            {props.running ? t({ ja: '■ 停止', en: '■ Stop' }) : t({ ja: '▶ 再生', en: '▶ Play' })}
          </Button>
          <Button onClick={props.onReplay} title="R">
            {t({ ja: '描き直す', en: 'Replay' })}
          </Button>
        </ButtonRow>
        <ButtonRow>
          <Button onClick={props.onToggleRotate} active={props.autoRotate} title="A">
            {t({ ja: '自動回転', en: 'Auto rotate' })}
          </Button>
          <Button onClick={props.onZoomIn} title="+">
            +
          </Button>
          <Button onClick={props.onZoomOut} title="−">
            −
          </Button>
        </ButtonRow>
        <Slider
          label={t({ ja: '速さ', en: 'Speed' })}
          value={props.speed}
          min={1}
          max={10}
          onChange={props.onSpeedChange}
        />
        <Stats
          steps={props.stats.shown}
          countLabel={{ ja: '全部の線', en: 'All lines' }}
          count={props.stats.total}
          fps={props.stats.fps}
        />
      </Section>

      <Section title={t({ ja: '形', en: 'Shapes' })}>
        <ButtonGrid>
          {props.presets.map((preset, i) => (
            <Button
              key={preset.id}
              onClick={() => props.onPresetChange(preset.id)}
              active={preset.id === props.presetId}
              title={String(i + 1)}
            >
              {t(preset.name)}
            </Button>
          ))}
        </ButtonGrid>
      </Section>

      <Section title={t({ ja: '数値', en: 'Numbers' })}>
        <Slider
          label={t({ ja: '書き換えの回数', en: 'Iterations' })}
          value={props.iterations}
          min={0}
          max={props.maxIterations}
          format={(value) =>
            value === props.doneIterations
              ? String(value)
              : t({
                  ja: `${value}（${props.doneIterations} まで）`,
                  en: `${value} (${props.doneIterations} done)`,
                })
          }
          onChange={props.onIterationsChange}
        />
        <Slider
          label={t({ ja: '曲がる角度', en: 'Angle' })}
          value={props.angle}
          min={5}
          max={120}
          step={0.5}
          format={(value) => `${value}°`}
          onChange={props.onAngleChange}
        />
        <Slider
          label={t({ ja: '種', en: 'Seed' })}
          value={props.seed}
          min={1}
          max={99}
          onChange={props.onSeedChange}
        />
      </Section>

      <Section title={t({ ja: '表示（形には影響しない）', en: 'Display (visual only)' })}>
        <Select
          label={t({ ja: '色', en: 'Colors' })}
          value={props.palette}
          onChange={(palette) => props.onPaletteChange(palette as Palette)}
        >
          {PALETTES.map((palette) => (
            <option key={palette.id} value={palette.id}>
              {t(palette.name)}
            </option>
          ))}
        </Select>
        <Slider
          label={t({ ja: '線の太さ', en: 'Thickness' })}
          value={props.thickness}
          min={0.5}
          max={4}
          step={0.1}
          format={(value) => `×${value.toFixed(1)}`}
          onChange={props.onThicknessChange}
        />
      </Section>
    </>
  );
}
