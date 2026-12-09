import { motion, useReducedMotion } from 'motion/react';
import { Icon } from '../../components/Illustrations';
import { lightColorInfo, robotModelInfo } from './content';
import {
  LIGHT_COLORS,
  ROBOT_MODELS,
  type LightColor,
  type RobotModel,
  type RobotState,
} from './model';
import { PuduRobotArt, WorkstationArt } from './RobotArtwork';

interface WorkstationStageProps {
  state: RobotState;
  message: string;
  onSelectModel: (model: RobotModel) => void;
  onSelectLight: (color: LightColor) => void;
  onWake: () => void;
}

function PowerIcon() {
  return (
    <svg
      className="icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d="M12 3v8" />
      <path d="M7.05 6.45a7.5 7.5 0 1 0 9.9 0" />
    </svg>
  );
}

export function WorkstationStage({
  state,
  message,
  onSelectModel,
  onSelectLight,
  onWake,
}: WorkstationStageProps) {
  const reduced = Boolean(useReducedMotion());

  return (
    <div className="robot-scene robot-scene-phase-0" aria-label="小普工作站">
      <div className="robot-stage-backdrop" aria-hidden="true">
        <div className="mall-window-sun" />
        <div className="mall-floor-band" />
      </div>

      <p className="sr-only" role="status" data-robot-status>
        {message}
      </p>

      <div className="workstation-hero">
        <div className="workstation-dock-wrap">
          <WorkstationArt lightColor={state.lightColor} charging={!state.awake} />
        </div>

        <motion.button
          type="button"
          className={`workstation-robot-btn ${state.awake ? 'awake' : 'sleeping'}`}
          onClick={onWake}
          aria-label={state.awake ? '和唤醒的小普打招呼' : '点一点唤醒小普'}
          animate={reduced ? undefined : state.awake ? { x: 24, y: [0, -5, 0] } : { x: 0, y: 0 }}
          transition={{ duration: 0.7 }}
          whileTap={reduced ? undefined : { scale: 0.96 }}
        >
          <PuduRobotArt
            model={state.model}
            lightColor={state.lightColor}
            expression={state.awake ? 'happy' : 'sleep'}
            waterLevel={state.awake ? 0.92 : 0.3}
            brushAngle={state.awake ? 35 : 0}
          />
        </motion.button>
      </div>

      <div className="robot-setup-dock" role="region" aria-label="挑选机器人和灯带">
        <div className="robot-model-row" role="group" aria-label="选择小普造型">
          {ROBOT_MODELS.map((model) => {
            const info = robotModelInfo[model];
            const active = state.model === model;
            return (
              <motion.button
                key={model}
                type="button"
                className={`robot-model-card ${active ? 'active' : ''}`}
                aria-label={`选择${info.name}`}
                aria-pressed={active}
                onClick={() => onSelectModel(model)}
                whileTap={reduced ? undefined : { scale: 0.95 }}
              >
                <span className="robot-model-thumb">
                  <PuduRobotArt
                    model={model}
                    lightColor={state.lightColor}
                    expression={active ? 'happy' : 'working'}
                  />
                </span>
              </motion.button>
            );
          })}
        </div>

        <div className="robot-setup-controls">
          <div className="robot-light-row" role="group" aria-label="选择灯带颜色">
            {LIGHT_COLORS.map((color) => {
              const info = lightColorInfo[color];
              const active = state.lightColor === color;
              return (
                <motion.button
                  key={color}
                  type="button"
                  className={`robot-light-swatch ${active ? 'active' : ''}`}
                  style={{ backgroundColor: info.glow, borderColor: info.hex }}
                  aria-label={`换上${info.name}`}
                  aria-pressed={active}
                  title={info.name}
                  onClick={() => onSelectLight(color)}
                  whileTap={reduced ? undefined : { scale: 0.9 }}
                />
              );
            })}
          </div>

          <motion.button
            type="button"
            className={`robot-wake-action robot-power-btn ${state.awake ? 'ready' : ''}`}
            onClick={onWake}
            aria-label={state.awake ? '再和机器人打个招呼' : '加满水唤醒小普'}
            title={state.awake ? '已开机' : '开机唤醒小普'}
            whileTap={reduced ? undefined : { scale: 0.92 }}
          >
            {state.awake ? <Icon name="check" /> : <PowerIcon />}
          </motion.button>
        </div>
      </div>
    </div>
  );
}
