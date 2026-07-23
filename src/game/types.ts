/**
 * 塔防游戏核心类型定义 v3
 *
 * 新增：
 * - 拖拽部署状态
 * - 波次敌人计数
 */

// ── 基础 ──
export interface Vector2 {
  x: number;
  y: number;
}

export type TileType = 0 | 1 | 2; // 0=路径  1=草地(可建塔)  2=障碍物
export type EnemyType = "basic" | "fast" | "tank" | "boss" | "sniper";
export type TowerType = "arrow" | "cannon" | "ice" | "lightning" | "healer";
export type GroundUnitType = "guard" | "heavy";
export type GameStatus = "preparing" | "playing" | "won" | "lost";

// ── 敌人 ──
export interface Enemy {
  id: number;
  type: EnemyType;
  hp: number;
  maxHp: number;
  speed: number;
  gold: number;
  position: Vector2;
  waypointIndex: number;
  alive: boolean;
  slowTimer: number;
  slowFactor: number;
  reachedBase: boolean;
  attack: number;
  attackSpeed: number;
  attackRange: number;
  attackCooldown: number;
}

// ── 防御塔 ──
export interface Tower {
  id: number;
  type: TowerType;
  tileCol: number;
  tileRow: number;
  position: Vector2;
  damage: number;
  range: number;
  fireRate: number;
  cooldown: number;
  target: Enemy | null;
  splash: number;
  slow: number;
  cost: number;
  hp: number;
  maxHp: number;
  deploymentOrder: number;
}

// ── 地面单位 ──
export interface GroundUnit {
  id: number;
  type: GroundUnitType;
  tileCol: number;
  tileRow: number;
  position: Vector2;
  hp: number;
  maxHp: number;
  defense: number;
  attack: number;
  attackSpeed: number;
  attackCooldown: number;
  blockCount: number;
  blockedEnemies: Enemy[];
  cost: number;
  deploymentOrder: number;
}

// ── 弹丸 ──
export interface Projectile {
  id: number;
  position: Vector2;
  target: Enemy;
  damage: number;
  speed: number;
  splash: number;
  slow: number;
}

// ── 波次 ──
export interface WaveSpawn {
  type: EnemyType;
  count: number;
  interval: number;
}

export interface WaveConfig {
  enemies: WaveSpawn[];
  preDelay: number;
}

// ── 属性表 ──
export interface TowerStats {
  damage: number;
  range: number;
  fireRate: number;
  splash: number;
  slow: number;
  cost: number;
  hp: number;
  color: string;
  name: string;
}

export interface EnemyStats {
  hp: number;
  speed: number;
  gold: number;
  attack: number;
  attackSpeed: number;
  attackRange: number;
  color: string;
  radius: number;
}

export interface GroundUnitStats {
  hp: number;
  defense: number;
  attack: number;
  attackSpeed: number;
  blockCount: number;
  cost: number;
  color: string;
  name: string;
}

// ── 地图定义 ──
export interface MapDefinition {
  mapData: number[][];
  waypoints: Vector2[];
}

// ── 拖拽部署状态 ──
export interface DragDeploy {
  type: TowerType | GroundUnitType;
  isTower: boolean;
  mouseX: number;
  mouseY: number;
  range: number;  // 攻击/阻挡范围
}

// ── 全局游戏状态 ──
export interface GameState {
  // 地图
  map: number[][];
  cols: number;
  rows: number;
  tileSize: number;
  waypoints: Vector2[];

  // 实体集
  enemies: Enemy[];
  towers: Tower[];
  groundUnits: GroundUnit[];
  projectiles: Projectile[];

  // 经济
  gold: number;
  lives: number;
  maxLives: number;

  // 波次
  currentWave: number;
  waveConfigs: WaveConfig[];
  waveSpawnQueue: { type: EnemyType; delay: number }[];
  waveSpawnTimer: number;
  waveActive: boolean;

  // 波次敌人计数（新增）
  waveEnemyTotal: number;   // 当前波次敌人总数
  waveEnemyKilled: number;  // 已消灭/到达的敌人数

  // 状态
  status: GameStatus;
  selectedTowerType: TowerType | null;
  selectedGroundType: GroundUnitType | null;

  // 部署序号计数器
  deploymentCounter: number;

  timeScale: number;
  nextId: number;
  time: number;
}
