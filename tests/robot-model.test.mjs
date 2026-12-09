import { describe, it, expect } from 'vite-plus/test';
import {
  canAdvanceRobotPhase,
  initialRobotState,
  restoreRobotState,
  updateRobotState,
} from '../src/worlds/robot/model';

describe('robot state machine', () => {
  it('requires waking the robot in phase 0 before riding the elevator', () => {
    let state = initialRobotState();
    expect(canAdvanceRobotPhase(state)).toBe(false);
    expect(updateRobotState(state, { type: 'NEXT' }).phase).toBe(0);

    state = updateRobotState(state, { type: 'SET_MODEL', model: 'mt1' });
    state = updateRobotState(state, { type: 'SET_LIGHT', color: 'peach' });
    state = updateRobotState(state, { type: 'WAKE' });
    expect(canAdvanceRobotPhase(state)).toBe(true);

    state = updateRobotState(state, { type: 'NEXT' });
    expect(state.phase).toBe(1);
    expect(state.model).toBe('mt1');
    expect(state.lightColor).toBe('peach');
  });

  it('tracks phase 1 vertical elevator events optionally and deduplicates them', () => {
    let state = updateRobotState(initialRobotState(), { type: 'WAKE' });
    state = updateRobotState(state, { type: 'NEXT' });
    expect(canAdvanceRobotPhase(state)).toBe(true);

    state = updateRobotState(state, { type: 'ELEVATOR_EVENT', event: 'board1f' });
    state = updateRobotState(state, { type: 'ELEVATOR_EVENT', event: 'board1f' });
    state = updateRobotState(state, { type: 'ELEVATOR_EVENT', event: 'arrive2f' });
    expect(state.elevatorEvents).toEqual(['board1f', 'arrive2f']);

    state = updateRobotState(state, { type: 'NEXT' });
    expect(state.phase).toBe(2);
  });

  it('manages single kid following, yields, and phase 3 maintenance', () => {
    let state = updateRobotState(initialRobotState(), { type: 'WAKE' });
    state = updateRobotState(state, { type: 'NEXT' });
    state = updateRobotState(state, { type: 'NEXT' });

    expect(canAdvanceRobotPhase(state)).toBe(false);
    state = updateRobotState(state, { type: 'TOGGLE_KID_FOLLOWING' });
    expect(state.kidFollowing).toBe(true);
    expect(canAdvanceRobotPhase(state)).toBe(true);

    state = updateRobotState(state, { type: 'SET_KID_FOLLOWING', following: false });
    expect(state.kidFollowing).toBe(false);

    state = updateRobotState(state, { type: 'RECORD_YIELD' });
    expect(state.yieldCount).toBe(1);
    expect(canAdvanceRobotPhase(state)).toBe(true);

    state = updateRobotState(state, { type: 'NEXT' });
    expect(state.phase).toBe(3);

    state = updateRobotState(state, { type: 'DO_MAINTENANCE', task: 'drain' });
    state = updateRobotState(state, { type: 'DO_MAINTENANCE', task: 'refill' });
    state = updateRobotState(state, { type: 'DO_MAINTENANCE', task: 'charge' });
    expect(state.maintenanceDone).toEqual(['drain', 'refill', 'charge']);

    const reset = updateRobotState(state, { type: 'RESET' });
    expect(reset).toEqual(initialRobotState());
  });

  it('rejects corrupted localStorage payloads safely', () => {
    expect(restoreRobotState(null)).toEqual(initialRobotState());
    expect(restoreRobotState({ phase: 2, awake: false })).toEqual(initialRobotState());
    expect(restoreRobotState({ phase: 1, model: 'ufo' })).toEqual(initialRobotState());

    const valid = {
      phase: 2,
      model: 'cc1',
      lightColor: 'sunny',
      awake: true,
      elevatorEvents: ['board1f', 'arrive2f'],
      kidFollowing: true,
      yieldCount: 2,
      maintenanceDone: [],
    };
    expect(restoreRobotState(valid)).toEqual(valid);
  });
});
