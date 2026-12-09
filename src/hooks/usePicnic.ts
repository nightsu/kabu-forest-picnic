import { useReducer } from 'react';
import { initialState, update } from '../game/model';

export function usePicnic() {
  const [state, dispatch] = useReducer(update, undefined, initialState);
  return { state, dispatch };
}
