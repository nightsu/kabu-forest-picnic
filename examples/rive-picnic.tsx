import { createRoot } from 'react-dom/client';
import { useReducer, useRef, useState } from 'react';
import { PicnicScene } from '../src/components/PicnicScene';
import { FoodTray } from '../src/components/FoodTray';
import type { Puppets } from '../src/components/AnimalPuppet';
import type { StageController } from '../src/components/PicnicStageRive';
import { FOODS, initialState, update, type PicnicState } from '../src/game/model';
import '../src/styles.css';
import '../src/plush.css';

function start(): PicnicState {
  return { ...initialState(), phase: 2, packed: [...FOODS], discoveries: ['acorn'] };
}
function Sandbox() {
  const [state, dispatch] = useReducer(update, undefined, start);
  const [daisy, setDaisy] = useState(false);
  const puppets = useRef<Puppets>({});
  const stageRef = useRef<StageController | null>(null);
  return (
    <main style={{ maxWidth: 1000, margin: 'auto', padding: 16 }}>
      <h1>三位野餐朋友</h1>
      <div style={{ position: 'relative', height: 'min(56vh, 480px)' }}>
        <PicnicScene
          state={state}
          daisy={daisy}
          puppets={puppets.current}
          stageRef={stageRef}
          message="点点朋友，或选食物分享。"
          onAction={dispatch}
          onDiscover={() => {}}
          onReplay={() => {}}
          onAnimal={(animal) => dispatch({ type: 'FEED', animal })}
        />
      </div>
      <FoodTray state={state} onFood={(food) => dispatch({ type: 'SELECT', food })} />
      <label>
        <input type="checkbox" checked={daisy} onChange={(e) => setDaisy(e.target.checked)} />
        戴上雏菊
      </label>
      <button onClick={() => location.reload()}>再玩一次</button>
    </main>
  );
}
createRoot(document.getElementById('root')!).render(<Sandbox />);
