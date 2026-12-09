import { describe, it, expect } from 'vite-plus/test';
import {
  FLOOR_BOUNDS,
  computeKidFollowerPose,
  createInitialArena,
  dismissObstacle,
  getDepthScale,
  spawnObstacleAhead,
  stepArena,
  summonRobotTo,
} from '../src/worlds/robot/cruiseEngine';

describe('eye-level 2.5D robot cruise engine', () => {
  it('detects obstacle ahead, triggers warning then brake, then detours into opposite lane', () => {
    let arena = createInitialArena();
    const startY = arena.robot.y;
    arena = spawnObstacleAhead(arena, 'kid');

    const seen = [];
    for (let i = 0; i < 160; i++) {
      const step = stepArena(arena, 0.05);
      arena = step.arena;
      seen.push(...step.events.map((e) => e.type));
      expect(arena.robot.x).toBeGreaterThanOrEqual(FLOOR_BOUNDS.minX);
      expect(arena.robot.x).toBeLessThanOrEqual(FLOOR_BOUNDS.maxX);
      expect(arena.robot.y).toBeGreaterThanOrEqual(FLOOR_BOUNDS.minY);
      expect(arena.robot.y).toBeLessThanOrEqual(FLOOR_BOUNDS.maxY);
    }

    expect(seen).toContain('warning');
    expect(seen).toContain('brake');
    expect(seen).toContain('detour');
    expect(Math.abs(arena.robot.y - startY)).toBeGreaterThan(15);
  });

  it('resumes cruising immediately when a blocking obstacle is tapped away', () => {
    let arena = createInitialArena();
    arena = spawnObstacleAhead(arena, 'cart');
    const obstacleId = arena.obstacles[0].id;

    for (let i = 0; i < 90; i++) {
      arena = stepArena(arena, 0.05).arena;
      if (arena.robot.mode === 'braking') break;
    }
    expect(arena.robot.mode).toBe('braking');

    const dismissed = dismissObstacle(arena, obstacleId);
    expect(dismissed.cleared?.id).toBe(obstacleId);
    expect(dismissed.arena.robot.mode).toBe('cruising');
  });

  it('scales actors larger in the foreground lane than in the background lane', () => {
    expect(getDepthScale(FLOOR_BOUNDS.maxY)).toBeGreaterThan(getDepthScale(FLOOR_BOUNDS.minY));
  });

  it('keeps the single kid trailing behind the robot and peeking while braking', () => {
    let arena = createInitialArena();
    arena = summonRobotTo(arena, 700, arena.robot.y);
    for (let i = 0; i < 20; i++) {
      arena = stepArena(arena, 0.05).arena;
    }
    const walkingPose = computeKidFollowerPose(arena.robot, true);
    expect(walkingPose).not.toBeNull();
    expect(walkingPose.walking).toBe(true);
    expect(walkingPose.peeking).toBe(false);
    expect(
      Math.hypot(walkingPose.x - arena.robot.x, walkingPose.y - arena.robot.y),
    ).toBeGreaterThan(70);

    arena = spawnObstacleAhead(arena, 'sign');
    for (let i = 0; i < 90; i++) {
      arena = stepArena(arena, 0.05).arena;
      if (arena.robot.mode === 'braking') break;
    }
    expect(arena.robot.mode).toBe('braking');
    const peekingPose = computeKidFollowerPose(arena.robot, true);
    expect(peekingPose.peeking).toBe(true);
    expect(peekingPose.walking).toBe(false);
  });
});
