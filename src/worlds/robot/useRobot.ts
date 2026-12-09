import { useReducer } from 'react';
import { initialRobotState, updateRobotState } from './model';

export function useRobot() {
  const [state, dispatch] = useReducer(updateRobotState, undefined, initialRobotState);
  return { state, dispatch };
}
