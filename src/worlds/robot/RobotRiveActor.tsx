import { useEffect, useState, type ReactNode } from 'react';
import { useRive } from '@rive-app/react-webgl2';
import {
  initRiveRuntime,
  loadRiveBuffer,
  preloadRiveAssets,
  waitForFirstRiveFrame,
} from '../../lib/riveLoader';
import type { RobotModel } from './model';

const publishedRobotRive = import.meta.glob<string>('../../assets/rive/robot-actors.riv', {
  eager: true,
  query: '?url',
  import: 'default',
});

const robotRiveUrl = Object.values(publishedRobotRive)[0] ?? null;

/** Warm the Rive runtime + robot buffer early (called at app start) so the actor is ready on entry. */
export function preloadRobotRiveAssets(): Promise<void> {
  if (!robotRiveUrl) return Promise.resolve();
  return preloadRiveAssets([robotRiveUrl]);
}

interface RobotRiveActorProps {
  model: RobotModel;
  paused: boolean;
  estopPressed: boolean;
  alert: boolean;
  sleeping: boolean;
  lookX?: number;
  lookY?: number;
  className?: string;
  /** Rendered only if Rive genuinely fails (or is unavailable) — never as a loading placeholder. */
  fallback?: ReactNode;
  /** Reports load progress so the stage can show a loading curtain until Rive is ready. */
  onStatus?: (status: 'loading' | 'ready' | 'failed') => void;
}

function RobotRiveCanvas({
  buffer,
  model,
  paused,
  estopPressed,
  alert,
  sleeping,
  lookX = 0,
  lookY = 0,
  fallback,
  onStatus,
}: Omit<RobotRiveActorProps, 'className'> & { buffer: ArrayBuffer }) {
  const [loaded, setLoaded] = useState(false);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const artboard = model === 'mt1' ? 'RobotMT1' : 'RobotCC1';

  const { rive, canvas, RiveComponent } = useRive(
    {
      buffer,
      artboard,
      stateMachine: 'MainSM',
      autoplay: true,
      autoBind: true,
      onLoad: () => setLoaded(true),
      onLoadError: () => setFailed(true),
    },
    { useOffscreenRenderer: true },
  );

  const vm = loaded ? rive?.viewModelInstance : undefined;

  useEffect(() => {
    if (!loaded || !rive || !vm || failed) return;
    let active = true;
    void waitForFirstRiveFrame(rive, requestAnimationFrame, {
      canvas,
      expectOpaqueStage: false,
    }).then(() => {
      if (active) setReady(true);
    });
    return () => {
      active = false;
    };
  }, [loaded, rive, vm, canvas, failed]);

  useEffect(() => {
    if (!vm || failed) return;
    const setBool = (name: string, val: boolean) => {
      const prop = vm.boolean(name);
      if (prop) prop.value = val;
    };
    const setNum = (name: string, val: number) => {
      const prop = vm.number(name);
      if (prop) prop.value = val;
    };
    setBool('isPaused', paused);
    setBool('estopPressed', estopPressed);
    setBool('isAlert', alert);
    setBool('isSleeping', sleeping);
    setNum('lookX', Math.max(-1, Math.min(1, lookX)));
    setNum('lookY', Math.max(-1, Math.min(1, lookY)));
  }, [vm, failed, paused, estopPressed, alert, sleeping, lookX, lookY]);

  useEffect(() => {
    onStatus?.(failed ? 'failed' : ready ? 'ready' : 'loading');
  }, [ready, failed, onStatus]);

  if (failed) return <>{fallback ?? null}</>;

  return (
    <div className="robot-rive-layer" data-ready={ready} aria-hidden="true">
      <RiveComponent />
    </div>
  );
}

/**
 * Optional compiled Rive robot renderer: activates automatically once
 * `npm run rive:robot` publishes `src/assets/rive/robot-actors.riv`.
 */
export function RobotRiveActor(props: RobotRiveActorProps) {
  const [buffer, setBuffer] = useState<ArrayBuffer | null>(null);

  useEffect(() => {
    if (!robotRiveUrl) return;
    let active = true;
    void initRiveRuntime()
      .then(() => loadRiveBuffer(robotRiveUrl))
      .then((loaded) => {
        if (active) setBuffer(loaded);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!robotRiveUrl) props.onStatus?.('failed');
    else if (!buffer) props.onStatus?.('loading');
  }, [buffer, props.onStatus]);

  if (!robotRiveUrl) return <>{props.fallback ?? null}</>;
  if (!buffer) return null;

  return (
    <div className={`robot-rive-host ${props.className ?? ''}`}>
      <RobotRiveCanvas
        key={props.model}
        buffer={buffer}
        model={props.model}
        paused={props.paused}
        estopPressed={props.estopPressed}
        alert={props.alert}
        sleeping={props.sleeping}
        lookX={props.lookX}
        lookY={props.lookY}
        fallback={props.fallback}
        onStatus={props.onStatus}
      />
    </div>
  );
}
