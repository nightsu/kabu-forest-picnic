import { useEffect, useReducer } from 'react';
import { initialRobotState, restoreRobotState, updateRobotState } from './model';

const SAVE_KEY = 'kabu-robot:v1';

function load() {
  try {
    return restoreRobotState(JSON.parse(localStorage.getItem(SAVE_KEY) || 'null'));
  } catch {
    return initialRobotState();
  }
}

export function useRobot() {
  const [state, dispatch] = useReducer(updateRobotState, undefined, load);
  useEffect(() => {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(state));
    } catch {
      /* Private browsing or full storage must never prevent playing. */
    }
  }, [state]);
  return { state, dispatch };
}
