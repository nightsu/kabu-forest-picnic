import type { FloorLevel, LightColor, MaintenanceTask, ObstacleKind, RobotModel } from './model';

export const robotModelInfo: Record<RobotModel, { name: string; desc: string }> = {
  cc1: {
    name: '小普',
    desc: '会洗地擦地的立式清洁机器人小普。',
  },
  mt1: {
    name: '小度',
    desc: '带两只大圆盘边刷的宽身扫地机器人小度。',
  },
};

export const lightColorInfo: Record<
  LightColor,
  { name: string; hex: string; glow: string; softBg: string }
> = {
  mint: {
    name: '薄荷蓝光',
    hex: '#46c7b4',
    glow: '#88f3e3',
    softBg: '#e1f7f3',
  },
  sunny: {
    name: '暖阳黄光',
    hex: '#f5be41',
    glow: '#ffe792',
    softBg: '#fff5d9',
  },
  peach: {
    name: '蜜桃粉光',
    hex: '#f2878d',
    glow: '#ffc6ca',
    softBg: '#ffecef',
  },
};

export const obstacleNames: Record<ObstacleKind, string> = {
  kid: '小朋友',
  cart: '迷你购物车',
  sign: '小心地滑牌',
};

export const maintenanceTaskNames: Record<MaintenanceTask, string> = {
  drain: '排污水倒垃圾',
  refill: '加满清水',
  charge: '充电待机',
};

export const robotChapters = [
  {
    label: '工作站出发',
    prompt: '来工作站看看，挑小普还是小度，按下开关出发吧。',
    next: '去坐观光电梯',
  },
  {
    label: '坐电梯换楼层',
    prompt: '点点一楼和二楼的电梯按钮，看机器人自己坐电梯上下楼吧。',
    next: '去大厅工作',
  },
  {
    label: '大厅巡航',
    prompt: '开始打扫啦！点身上的开关和红色急停键，或者点后方电梯都能互动哦。',
    next: '返回工作站',
  },
  {
    label: '回站充电合影',
    prompt: '打扫完成啦！帮机器人排污水、加清水、充好电，留一张纪念照吧。',
    next: '再玩一次',
  },
] as const;

export function getFloorLabel(floor: FloorLevel): string {
  return floor === 1 ? '一楼' : '二楼';
}

export function getAtriumHeading(floor: FloorLevel): string {
  return `${getFloorLabel(floor)}大厅巡航`;
}

export function getElevatorNextLabel(floor: FloorLevel): string {
  return `去${getFloorLabel(floor)}大厅`;
}

export const YIELD_VOICE_IDS = ['robot-yield-1', 'robot-yield-2', 'robot-yield-3'] as const;
