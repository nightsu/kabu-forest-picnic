import type { LightColor, MaintenanceTask, ObstacleKind, RobotModel } from './model';

export const robotModelInfo: Record<RobotModel, { name: string; desc: string }> = {
  cc1: {
    name: '圆圆小普',
    desc: '带透明水箱的圆润扫地机器人小普。',
  },
  mt1: {
    name: '宽宽小普',
    desc: '带两只大边刷的宽身扫地机器人小普。',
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
    prompt: '来工作站看看，挑一台扫地机器人小普，开机出发吧。',
    next: '去坐观光电梯',
  },
  {
    label: '坐电梯上二楼',
    prompt: '点点一楼和二楼的电梯按钮，看小普自己坐电梯上二楼吧。',
    next: '去二楼大厅',
  },
  {
    label: '二楼大厅巡航',
    prompt: '小普开始工作啦，点小朋友跟着走，点小普前面或后面就能切换位置哦。',
    next: '返回工作站',
  },
  {
    label: '回站充电合影',
    prompt: '清洁任务完成啦，帮小普排污水、加清水、充好电，留一张纪念照吧。',
    next: '再看一次小普',
  },
] as const;

export const YIELD_VOICE_IDS = ['robot-yield-1', 'robot-yield-2', 'robot-yield-3'] as const;
