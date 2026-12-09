import { motion, useReducedMotion } from 'motion/react';
import { Icon } from '../../components/Illustrations';
import { maintenanceTaskNames } from './content';
import type { MaintenanceTask, RobotState } from './model';
import { PuduRobotArt, WorkstationArt } from './RobotArtwork';

interface MaintenanceStageProps {
  state: RobotState;
  message: string;
  onDoTask: (task: MaintenanceTask) => void;
  onOpenPhoto: () => void;
}

function TaskArt({ task }: { task: MaintenanceTask }) {
  if (task === 'drain') {
    return (
      <svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
        <path
          d="M18 18 H46 L42 50 H22 Z"
          fill="#d9e5dc"
          stroke="#4f665a"
          strokeWidth="2.8"
          strokeLinejoin="round"
        />
        <path d="M25 32 Q32 26 39 32 L38 44 H26 Z" fill="#9fb5a9" />
        <path
          d="M32 10 V24 M26 19 L32 25 L38 19"
          stroke="#5c7b6f"
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  if (task === 'refill') {
    return (
      <svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
        <path
          d="M32 10 C32 10 18 28 18 39 C18 47 24 53 32 53 C40 53 46 47 46 39 C46 28 32 10 32 10 Z"
          fill="#7cdcd3"
          stroke="#3e7b74"
          strokeWidth="2.8"
        />
        <ellipse cx="27" cy="36" rx="3.5" ry="6" transform="rotate(-18 27 36)" fill="#d6fbf7" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <rect
        x="14"
        y="20"
        width="32"
        height="24"
        rx="6"
        fill="#dff5e4"
        stroke="#3f7351"
        strokeWidth="2.8"
      />
      <rect x="46" y="26" width="5" height="12" rx="2.5" fill="#3f7351" />
      <path
        d="M31 24 L24 34 H30 L28 42 L37 31 H31 Z"
        fill="#59c97b"
        stroke="#376e49"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function MaintenanceStage({ state, message, onDoTask, onOpenPhoto }: MaintenanceStageProps) {
  const reduced = Boolean(useReducedMotion());
  const drained = state.maintenanceDone.includes('drain');
  const refilled = state.maintenanceDone.includes('refill');
  const charged = state.maintenanceDone.includes('charge');

  return (
    <div className="robot-scene robot-scene-phase-3" aria-label="回工作站维护与合影">
      <div className="robot-stage-backdrop" aria-hidden="true">
        <div className="mall-window-sun" />
        <div className="mall-floor-band" />
      </div>

      <p className="sr-only" role="status" data-robot-status>
        {message}
      </p>

      <div className="workstation-hero maintenance-hero">
        <div className={`workstation-dock-wrap ${charged ? 'is-charging' : ''}`}>
          <WorkstationArt lightColor={state.lightColor} charging={charged} />
        </div>

        {/* Robot visibly rolls smoothly back into the charging dock when 'charge' is tapped! */}
        <motion.div
          className={`workstation-robot-parked ${charged ? 'is-docked' : ''}`}
          data-docked={charged ? 'true' : 'false'}
          initial={false}
          animate={{
            x: charged ? '-72%' : '14%',
          }}
          transition={reduced ? { duration: 0.08 } : { duration: 0.95, ease: [0.25, 0.1, 0.25, 1] }}
        >
          <PuduRobotArt
            model={state.model}
            lightColor={state.lightColor}
            expression={charged ? 'sleep' : refilled ? 'happy' : 'working'}
            waterLevel={refilled ? 0.96 : drained ? 0.15 : 0.45}
            brushAngle={0}
          />
          {charged && (
            <span className="charging-bolt-badge" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none">
                <path
                  d="M13 2 L5 13 H12 L10 22 L19 10 H12 Z"
                  fill="#66dc88"
                  stroke="#2f7044"
                  strokeWidth="1.8"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
          )}
        </motion.div>
      </div>

      {/* Pure-icon bottom maintenance dock (zero defensive text labels) */}
      <div className="maintenance-dock" role="region" aria-label="睡前护理与拍照">
        {(['drain', 'refill', 'charge'] as const).map((task) => {
          const done = state.maintenanceDone.includes(task);
          return (
            <motion.button
              key={task}
              type="button"
              className={`maintenance-btn ${done ? 'done' : ''}`}
              aria-label={maintenanceTaskNames[task]}
              aria-pressed={done}
              title={maintenanceTaskNames[task]}
              onClick={() => onDoTask(task)}
              whileTap={reduced ? undefined : { scale: 0.9 }}
            >
              <span className="maintenance-btn-art">
                <TaskArt task={task} />
              </span>
              {done && (
                <span className="maintenance-done-badge" aria-hidden="true">
                  <Icon name="check" />
                </span>
              )}
            </motion.button>
          );
        })}

        <motion.button
          type="button"
          className="maintenance-photo-btn"
          aria-label="拍清洁纪念照"
          title="拍清洁纪念照"
          onClick={onOpenPhoto}
          whileTap={reduced ? undefined : { scale: 0.9 }}
        >
          <Icon name="camera" />
        </motion.button>
      </div>
    </div>
  );
}
