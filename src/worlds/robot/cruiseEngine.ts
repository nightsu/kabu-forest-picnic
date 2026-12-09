import type { ObstacleKind } from './model';

export const ARENA_WIDTH = 1200;
export const ARENA_HEIGHT = 520;

export const FLOOR_BOUNDS = {
  minX: 145,
  maxX: 1055,
  minY: 325,
  maxY: 452,
} as const;

const BACK_LANE_Y = 342;
const FRONT_LANE_Y = 434;

export const PATROL_WAYPOINTS: readonly { x: number; y: number }[] = [
  { x: 960, y: BACK_LANE_Y },
  { x: 960, y: FRONT_LANE_Y },
  { x: 240, y: FRONT_LANE_Y },
  { x: 240, y: BACK_LANE_Y },
];

export type RobotCruiseMode = 'cruising' | 'warning' | 'braking' | 'detouring';

export interface TrailPoint {
  x: number;
  y: number;
  facing: 1 | -1;
}

export interface CleanSheenPoint {
  x: number;
  y: number;
  age: number;
}

export interface RobotActorState {
  x: number;
  y: number;
  heading: number;
  facing: 1 | -1;
  mode: RobotCruiseMode;
  modeTimer: number;
  speed: number;
  waypointIndex: number;
  targetPoint: { x: number; y: number } | null;
  detourTarget: { x: number; y: number } | null;
  activeObstacleId: number | null;
  brushAngle: number;
  trail: TrailPoint[];
  /** Time-aged floor sheen points that smoothly evaporate to opacity 0 instead of snapping shorter. */
  cleanSheen: CleanSheenPoint[];
}

export interface ArenaObstacle {
  id: number;
  kind: ObstacleKind;
  x: number;
  y: number;
  ttl: number;
  status: 'waiting' | 'yielding' | 'clearing';
  clearTimer: number;
}

export interface ArenaState {
  robot: RobotActorState;
  obstacles: ArenaObstacle[];
  nextEntityId: number;
}

export type ArenaEvent =
  | { type: 'warning'; obstacleId: number; kind: ObstacleKind }
  | { type: 'brake'; obstacleId: number; kind: ObstacleKind }
  | { type: 'detour'; obstacleId: number | null }
  | { type: 'cleared'; obstacleId: number; kind: ObstacleKind };

export interface KidFollowerPose {
  x: number;
  y: number;
  facing: 1 | -1;
  scale: number;
  peeking: boolean;
  walking: boolean;
}

export const SHEEN_MAX_AGE = 5.2;

const BASE_SPEED = 58;
const WARNING_DX = 190;
const BRAKE_DX = 118;
const LANE_BAND_Y = 44;
const BRAKE_HOLD_SEC = 1.9;
const DETOUR_MAX_SEC = 3.2;
const TRAIL_SPACING = 8;
const SHEEN_SPACING = 14;
const MAX_TRAIL_POINTS = 100;

export function clampFloorPoint(x: number, y: number): { x: number; y: number } {
  return {
    x: Math.max(FLOOR_BOUNDS.minX, Math.min(FLOOR_BOUNDS.maxX, x)),
    y: Math.max(FLOOR_BOUNDS.minY, Math.min(FLOOR_BOUNDS.maxY, y)),
  };
}

/** Eye-level 2.5D depth scaling: farther back (smaller y) looks slightly smaller, closer front looks larger. */
export function getDepthScale(y: number): number {
  const t = Math.max(
    0,
    Math.min(1, (y - FLOOR_BOUNDS.minY) / (FLOOR_BOUNDS.maxY - FLOOR_BOUNDS.minY)),
  );
  return 0.82 + t * 0.3;
}

function dist(ax: number, ay: number, bx: number, by: number): number {
  return Math.hypot(bx - ax, by - ay);
}

export function createInitialArena(): ArenaState {
  const start = { x: 270, y: FRONT_LANE_Y };
  const trail: TrailPoint[] = [];
  for (let i = 20; i >= 0; i--) {
    trail.push({
      x: Math.max(FLOOR_BOUNDS.minX, start.x - i * TRAIL_SPACING),
      y: start.y,
      facing: 1,
    });
  }
  return {
    robot: {
      x: start.x,
      y: start.y,
      heading: 0,
      facing: 1,
      mode: 'cruising',
      modeTimer: 0,
      speed: BASE_SPEED,
      waypointIndex: 1,
      targetPoint: null,
      detourTarget: null,
      activeObstacleId: null,
      brushAngle: 0,
      trail,
      cleanSheen: [{ x: start.x, y: start.y, age: 0 }],
    },
    obstacles: [],
    nextEntityId: 1,
  };
}

export function spawnObstacleAhead(arena: ArenaState, kind: ObstacleKind): ArenaState {
  const aheadX = arena.robot.x + arena.robot.facing * 185;
  const spot = clampFloorPoint(aheadX, arena.robot.y);
  const tooClose = Math.abs(spot.x - arena.robot.x) < 110;
  const finalSpot = tooClose
    ? clampFloorPoint(arena.robot.x - arena.robot.facing * 185, arena.robot.y)
    : spot;
  const nextFacing: 1 | -1 = finalSpot.x >= arena.robot.x ? 1 : -1;

  const kept = arena.obstacles.filter((o) => (kind === 'kid' ? o.kind !== 'kid' : true)).slice(-3);

  const obstacle: ArenaObstacle = {
    id: arena.nextEntityId,
    kind,
    x: finalSpot.x,
    y: finalSpot.y,
    ttl: 16,
    status: 'waiting',
    clearTimer: 0,
  };
  return {
    ...arena,
    robot: {
      ...arena.robot,
      facing: nextFacing,
      targetPoint: { x: finalSpot.x, y: finalSpot.y },
    },
    obstacles: [...kept, obstacle],
    nextEntityId: arena.nextEntityId + 1,
  };
}

export function removeKidObstacles(arena: ArenaState): ArenaState {
  const nextObstacles = arena.obstacles.filter((o) => o.kind !== 'kid');
  const clearedActive =
    arena.robot.activeObstacleId !== null &&
    !nextObstacles.some((o) => o.id === arena.robot.activeObstacleId);
  return {
    ...arena,
    obstacles: nextObstacles,
    robot: clearedActive
      ? { ...arena.robot, mode: 'cruising', modeTimer: 0, activeObstacleId: null }
      : arena.robot,
  };
}

export function summonRobotTo(arena: ArenaState, x: number, y: number): ArenaState {
  const spot = clampFloorPoint(x, y);
  return {
    ...arena,
    robot: {
      ...arena.robot,
      targetPoint: spot,
      facing: spot.x >= arena.robot.x ? 1 : -1,
    },
  };
}

export function dismissObstacle(
  arena: ArenaState,
  obstacleId: number,
): { arena: ArenaState; cleared: ArenaObstacle | null } {
  const found = arena.obstacles.find((o) => o.id === obstacleId && o.status !== 'clearing');
  if (!found) return { arena, cleared: null };
  const nextObstacles = arena.obstacles.map((o) =>
    o.id === obstacleId ? { ...o, status: 'clearing' as const, clearTimer: 0.4 } : o,
  );
  const wasBlocking = arena.robot.activeObstacleId === obstacleId;
  const nextRobot =
    wasBlocking && (arena.robot.mode === 'braking' || arena.robot.mode === 'warning')
      ? {
          ...arena.robot,
          mode: 'cruising' as const,
          modeTimer: 0,
          activeObstacleId: null,
          targetPoint: null,
        }
      : arena.robot;
  return {
    arena: {
      ...arena,
      obstacles: nextObstacles,
      robot: nextRobot,
    },
    cleared: found,
  };
}

function findForwardObstacle(
  robot: RobotActorState,
  obstacles: readonly ArenaObstacle[],
): { obstacle: ArenaObstacle; dx: number } | null {
  let nearest: { obstacle: ArenaObstacle; dx: number } | null = null;
  for (const obs of obstacles) {
    if (obs.status === 'clearing') continue;
    const dy = Math.abs(obs.y - robot.y);
    if (dy > LANE_BAND_Y) continue;
    const signedDx = (obs.x - robot.x) * robot.facing;
    if (signedDx < -18 || signedDx > WARNING_DX) continue;
    const absDx = Math.max(0, signedDx);
    if (!nearest || absDx < nearest.dx) {
      nearest = { obstacle: obs, dx: absDx };
    }
  }
  return nearest;
}

export function stepArena(
  arena: ArenaState,
  dtRaw: number,
): { arena: ArenaState; events: ArenaEvent[] } {
  const dt = Math.max(0.001, Math.min(0.08, dtRaw));
  const events: ArenaEvent[] = [];

  let obstacles: ArenaObstacle[] = [];
  for (const obs of arena.obstacles) {
    if (obs.status === 'clearing') {
      const nextClear = obs.clearTimer - dt;
      if (nextClear > 0) obstacles.push({ ...obs, clearTimer: nextClear });
      continue;
    }
    const nextTtl = obs.ttl - dt;
    if (nextTtl > 0) {
      obstacles.push({ ...obs, ttl: nextTtl });
    }
  }

  const robot: RobotActorState = {
    ...arena.robot,
    trail: arena.robot.trail,
    cleanSheen: arena.robot.cleanSheen
      .map((pt) => ({ ...pt, age: pt.age + dt }))
      .filter((pt) => pt.age < SHEEN_MAX_AGE),
  };

  const activeMissing =
    robot.activeObstacleId !== null &&
    !obstacles.some((o) => o.id === robot.activeObstacleId && o.status !== 'clearing');
  if (activeMissing && (robot.mode === 'braking' || robot.mode === 'warning')) {
    robot.mode = 'cruising';
    robot.modeTimer = 0;
    robot.activeObstacleId = null;
  }

  const detected = robot.mode === 'detouring' ? null : findForwardObstacle(robot, obstacles);

  if (robot.mode === 'braking') {
    robot.speed = 0;
    robot.modeTimer += dt;
    if (robot.modeTimer >= BRAKE_HOLD_SEC) {
      const otherLaneY = robot.y > (BACK_LANE_Y + FRONT_LANE_Y) / 2 ? BACK_LANE_Y : FRONT_LANE_Y;
      const detourPoint = clampFloorPoint(robot.x + robot.facing * 220, otherLaneY);
      robot.mode = 'detouring';
      robot.modeTimer = 0;
      robot.detourTarget = detourPoint;
      robot.targetPoint = null;
      events.push({ type: 'detour', obstacleId: robot.activeObstacleId });
    }
  } else if (robot.mode === 'detouring') {
    robot.modeTimer += dt;
    const target = robot.detourTarget ?? clampFloorPoint(robot.x + robot.facing * 180, BACK_LANE_Y);
    const angle = Math.atan2(target.y - robot.y, target.x - robot.x);
    robot.heading = angle;
    robot.speed = BASE_SPEED * 0.92;
    const next = clampFloorPoint(
      robot.x + Math.cos(angle) * robot.speed * dt,
      robot.y + Math.sin(angle) * robot.speed * dt,
    );
    robot.x = next.x;
    robot.y = next.y;
    if (Math.abs(Math.cos(angle)) > 0.15) {
      robot.facing = Math.cos(angle) >= 0 ? 1 : -1;
    }
    if (dist(robot.x, robot.y, target.x, target.y) < 22 || robot.modeTimer >= DETOUR_MAX_SEC) {
      robot.mode = 'cruising';
      robot.modeTimer = 0;
      robot.detourTarget = null;
      robot.activeObstacleId = null;
    }
  } else {
    if (detected && detected.dx <= BRAKE_DX) {
      robot.mode = 'braking';
      robot.modeTimer = 0;
      robot.speed = 0;
      robot.activeObstacleId = detected.obstacle.id;
      obstacles = obstacles.map((o) =>
        o.id === detected.obstacle.id ? { ...o, status: 'yielding' as const } : o,
      );
      events.push({
        type: 'brake',
        obstacleId: detected.obstacle.id,
        kind: detected.obstacle.kind,
      });
    } else if (detected) {
      if (robot.mode !== 'warning' || robot.activeObstacleId !== detected.obstacle.id) {
        events.push({
          type: 'warning',
          obstacleId: detected.obstacle.id,
          kind: detected.obstacle.kind,
        });
      }
      robot.mode = 'warning';
      robot.activeObstacleId = detected.obstacle.id;
      robot.speed = BASE_SPEED * 0.45;
    } else {
      robot.mode = 'cruising';
      robot.activeObstacleId = null;
      robot.speed = BASE_SPEED;
    }

    if (robot.speed > 0) {
      let goal = robot.targetPoint;
      if (!goal) {
        const wp = PATROL_WAYPOINTS[robot.waypointIndex % PATROL_WAYPOINTS.length]!;
        if (dist(robot.x, robot.y, wp.x, wp.y) < 28) {
          robot.waypointIndex = (robot.waypointIndex + 1) % PATROL_WAYPOINTS.length;
        }
        goal = PATROL_WAYPOINTS[robot.waypointIndex % PATROL_WAYPOINTS.length]!;
      } else if (dist(robot.x, robot.y, goal.x, goal.y) < 24) {
        robot.targetPoint = null;
      }

      const angle = Math.atan2(goal.y - robot.y, goal.x - robot.x);
      robot.heading = angle;
      if (Math.abs(Math.cos(angle)) > 0.12) {
        robot.facing = Math.cos(angle) >= 0 ? 1 : -1;
      }
      const next = clampFloorPoint(
        robot.x + Math.cos(angle) * robot.speed * dt,
        robot.y + Math.sin(angle) * robot.speed * dt,
      );
      robot.x = next.x;
      robot.y = next.y;
    }
  }

  if (robot.mode !== 'braking') {
    robot.brushAngle = (robot.brushAngle + 280 * dt) % 360;
  }

  const lastTrail = robot.trail.at(-1);
  if (!lastTrail || dist(lastTrail.x, lastTrail.y, robot.x, robot.y) >= TRAIL_SPACING) {
    const nextTrail = [...robot.trail, { x: robot.x, y: robot.y, facing: robot.facing }];
    if (nextTrail.length > MAX_TRAIL_POINTS) {
      nextTrail.splice(0, nextTrail.length - MAX_TRAIL_POINTS);
    }
    robot.trail = nextTrail;
  }

  const lastSheen = robot.cleanSheen.at(-1);
  if (!lastSheen || dist(lastSheen.x, lastSheen.y, robot.x, robot.y) >= SHEEN_SPACING) {
    robot.cleanSheen = [...robot.cleanSheen, { x: robot.x, y: robot.y, age: 0 }];
  }

  return {
    arena: {
      ...arena,
      robot,
      obstacles,
    },
    events,
  };
}

export function computeKidFollowerPose(
  robot: RobotActorState,
  kidFollowing: boolean,
): KidFollowerPose | null {
  if (!kidFollowing) return null;
  const peeking = robot.mode === 'braking' || robot.mode === 'warning';
  const walking = robot.speed > 8 && !peeking;

  let remaining = 128;
  let px = robot.x;
  let py = robot.y;
  let resolved = false;

  for (let i = robot.trail.length - 1; i > 0; i--) {
    const cur = robot.trail[i]!;
    const prev = robot.trail[i - 1]!;
    const segLen = dist(cur.x, cur.y, prev.x, prev.y);
    if (segLen >= remaining && segLen > 0.001) {
      const t = remaining / segLen;
      px = cur.x + (prev.x - cur.x) * t;
      py = cur.y + (prev.y - cur.y) * t;
      resolved = true;
      break;
    }
    remaining -= segLen;
    px = prev.x;
    py = prev.y;
  }

  if (!resolved) {
    px = robot.x - robot.facing * remaining;
    py = robot.y;
  }

  const clamped = clampFloorPoint(px, py);
  return {
    x: clamped.x,
    y: clamped.y,
    facing: robot.x >= clamped.x ? 1 : -1,
    scale: getDepthScale(clamped.y),
    peeking,
    walking,
  };
}
