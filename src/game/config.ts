import type {
  TowerStats, EnemyStats, GroundUnitStats, WaveConfig, MapDefinition, Vector2,
} from "./types";

// ═══════════════════════════════════════════
// 画布 & 网格
// ═══════════════════════════════════════════
export const CANVAS_WIDTH = 1280;
export const CANVAS_HEIGHT = 704;
export const TILE_SIZE = 64;
export const COLS = CANVAS_WIDTH / TILE_SIZE;
export const ROWS = CANVAS_HEIGHT / TILE_SIZE;

function tp(col: number, row: number): Vector2 {
  return { x: col * TILE_SIZE + TILE_SIZE / 2, y: row * TILE_SIZE + TILE_SIZE / 2 };
}

function generateMap(waypoints: Vector2[], blockedTiles: [number, number][] = []): MapDefinition {
  const map: number[][] = Array.from({ length: ROWS }, () => Array(COLS).fill(1));
  for (let i = 0; i < waypoints.length - 1; i++) {
    const a = waypoints[i], b = waypoints[i + 1];
    markLine(map, Math.floor(a.x/TILE_SIZE), Math.floor(a.y/TILE_SIZE), Math.floor(b.x/TILE_SIZE), Math.floor(b.y/TILE_SIZE));
  }
  for (const [c, r] of blockedTiles) {
    if (r >= 0 && r < ROWS && c >= 0 && c < COLS && map[r][c] === 1) map[r][c] = 2;
  }
  return { mapData: map, waypoints: waypoints.map((w) => ({ ...w })) };
}

function markLine(map: number[][], x0: number, y0: number, x1: number, y1: number): void {
  const stepX = x1 >= x0 ? 1 : -1, stepY = y1 >= y0 ? 1 : -1;
  let cx = x0, cy = y0;
  const dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0);
  if (dx >= dy) {
    while (cx !== x1) { if (cy>=0&&cy<ROWS&&cx>=0&&cx<COLS) map[cy][cx]=0; cx+=stepX; }
    while (cy !== y1) { if (cy>=0&&cy<ROWS&&cx>=0&&cx<COLS) map[cy][cx]=0; cy+=stepY; }
  } else {
    while (cy !== y1) { if (cy>=0&&cy<ROWS&&cx>=0&&cx<COLS) map[cy][cx]=0; cy+=stepY; }
    while (cx !== x1) { if (cy>=0&&cy<ROWS&&cx>=0&&cx<COLS) map[cy][cx]=0; cx+=stepX; }
  }
  if (cy>=0&&cy<ROWS&&cx>=0&&cx<COLS) map[cy][cx]=0;
}

// ═══════════════════════════════════════════
// 10 张地图 — 辐射废墟主题
// ═══════════════════════════════════════════
const MAP1_WP = [tp(0,5), tp(8,5), tp(8,2), tp(19,2)];
const MAP2_WP = [tp(0,5), tp(4,5), tp(4,2), tp(10,2), tp(10,8), tp(16,8), tp(16,5), tp(19,5)];
const MAP3_WP = [tp(0,2), tp(6,2), tp(6,5), tp(12,5), tp(12,8), tp(16,8), tp(16,5), tp(19,5)];
const MAP4_WP = [tp(0,1), tp(18,1), tp(18,9), tp(2,9), tp(2,5), tp(19,5)];
const MAP5_WP = [tp(0,5), tp(3,5), tp(3,2), tp(10,2), tp(10,5), tp(14,5), tp(14,8), tp(6,8), tp(6,5), tp(19,5)];
const MAP6_WP = [tp(0,5), tp(2,5), tp(2,2), tp(7,2), tp(7,8), tp(11,8), tp(11,3), tp(15,3), tp(15,7), tp(18,7), tp(18,5), tp(19,5)];
const MAP7_WP = [tp(0,5), tp(5,5), tp(5,1), tp(14,1), tp(14,9), tp(6,9), tp(6,5), tp(19,5)];
const MAP8_WP = [tp(0,3), tp(5,3), tp(5,5), tp(10,5), tp(15,5), tp(19,5)];
const MAP9_WP = [tp(0,5), tp(2,5), tp(2,2), tp(6,2), tp(6,5), tp(9,5), tp(9,8), tp(13,8), tp(13,3), tp(16,3), tp(16,6), tp(19,6)];
const MAP10_WP = [tp(0,5), tp(1,5), tp(1,1), tp(4,1), tp(4,8), tp(8,8), tp(8,3), tp(12,3), tp(12,9), tp(15,9), tp(15,4), tp(18,4), tp(18,6), tp(19,6)];

const MAP_BLOCKED: [number, number][][] = [
  [], [[7,7],[12,4]], [[4,3],[11,6],[14,2]], [[6,5],[12,3],[15,7],[8,8]],
  [[5,3],[5,7],[12,3],[12,7]], [[4,4],[9,4],[13,4],[9,6],[13,6]],
  [[3,3],[8,5],[12,5],[16,3],[10,7]], [[7,1],[7,9],[12,2],[12,8],[3,5],[17,5]],
  [[4,3],[8,6],[11,4],[15,5],[7,3],[14,7]], [[2,3],[6,5],[10,2],[10,6],[14,4],[17,7],[4,7]],
];

const ALL_WAYPOINTS = [MAP1_WP, MAP2_WP, MAP3_WP, MAP4_WP, MAP5_WP, MAP6_WP, MAP7_WP, MAP8_WP, MAP9_WP, MAP10_WP];

export function getMapDefinition(levelId: number): MapDefinition {
  const idx = Math.min(levelId - 1, 9);
  return generateMap(ALL_WAYPOINTS[idx], MAP_BLOCKED[idx]);
}

const DEFAULT_MAP = generateMap(MAP1_WP, MAP_BLOCKED[0]);
export const MAP_DATA = DEFAULT_MAP.mapData;
export const WAYPOINTS = DEFAULT_MAP.waypoints;

// ═══════════════════════════════════════════
// 防御塔属性表（箭塔+5伤害，新增医疗塔）
// ═══════════════════════════════════════════
export const TOWER_STATS: Record<string, TowerStats> = {
  arrow:     { damage:20, range:150, fireRate:1.2, splash:0,  slow:0,   cost:50,  hp:100, color:"#ffcc00", name:"箭塔" },
  cannon:    { damage:40, range:120, fireRate:0.5, splash:60, slow:0,   cost:100, hp:150, color:"#ff4444", name:"炮塔" },
  ice:       { damage:8,  range:130, fireRate:0.8, splash:0,  slow:1.5, cost:75,  hp:100, color:"#44ccff", name:"冰塔" },
  lightning: { damage:30, range:140, fireRate:0.9, splash:0,  slow:0,   cost:120, hp:80,  color:"#cc44ff", name:"电塔" },
  healer:    { damage:0,  range:192, fireRate:1.0, splash:0,  slow:0,   cost:60,  hp:120, color:"#44ff88", name:"医疗塔" },
};

// 医疗塔治疗量（每跳）
export const HEAL_AMOUNT = 15;

// ═══════════════════════════════════════════
// 地面单位属性表
// ═══════════════════════════════════════════
export const GROUND_UNIT_STATS: Record<string, GroundUnitStats> = {
  guard: { hp:200, defense:8,  attack:20, attackSpeed:1.0, blockCount:1, cost:30,  color:"#88ccff", name:"近卫" },
  heavy: { hp:500, defense:25, attack:10, attackSpeed:0.7, blockCount:3, cost:70,  color:"#6688aa", name:"重装" },
};

// 地面单位阻挡范围（像素），用于部署预览
export const GROUND_CONTACT_RANGE = TILE_SIZE * 0.6;

// ═══════════════════════════════════════════
// 敌人属性表（sniper攻-4、射程缩小）
// ═══════════════════════════════════════════
export const ENEMY_STATS: Record<string, EnemyStats> = {
  basic:  { hp:100, speed:80,  gold:15, attack:5,  attackSpeed:0.5, attackRange:0,   color:"#88ff88", radius:10 },
  fast:   { hp:60,  speed:140, gold:12,  attack:3,  attackSpeed:0.8, attackRange:0,   color:"#ffdd44", radius:8  },
  tank:   { hp:350, speed:50,  gold:35, attack:12, attackSpeed:0.4, attackRange:0,   color:"#ff8844", radius:14 },
  boss:   { hp:900, speed:40,  gold:120, attack:30, attackSpeed:0.5, attackRange:0,   color:"#ff2244", radius:18 },
  sniper: { hp:45,  speed:60,  gold:25, attack:14, attackSpeed:1.0, attackRange:140, color:"#ff66aa", radius:9  },
};

// ═══════════════════════════════════════════

// ═══════════════════════════════════════════
// 波次配置 — 基础模板（对应第1关）
// ═══════════════════════════════════════════
const BASE_WAVE_CONFIGS: WaveConfig[] = [
  { preDelay: 3, enemies: [
    { type:"basic", count:10, interval:2.0 },
  ]},
  { preDelay: 3, enemies: [
    { type:"basic", count:5, interval:1.7 },
    { type:"fast", count:5, interval:1.3 },
  ]},
  { preDelay: 3, enemies: [
    { type:"basic", count:3, interval:1.5 },
    { type:"fast", count:3, interval:1.3 },
    { type:"tank", count:3, interval:2.5 },
  ]},
  { preDelay: 3, enemies: [
    { type:"basic", count:4, interval:1.0 },
    { type:"tank", count:4, interval:1.7 },
    { type:"sniper", count:3, interval:1.7 },
  ]},
  { preDelay: 5, enemies: [
    { type:"fast", count:4, interval:0.8 },
    { type:"tank", count:3, interval:1.7 },
    { type:"sniper", count:3, interval:1.3 },
    { type:"boss", count:2, interval:3.0 },
  ]},
];

/**
 * 根据关卡号生成难度梯度波次配置
 *
 * 难度曲线设计：
 *  第1关：纯 basic，5 波，教学关
 *  第2关：basic+fast 混合
 *  第3关：tank 加入
 *  第4关：sniper 远程敌人加入
 *  第5关：boss 首次出现
 *  第6-8关：敌人数量递增，boss 提前出场
 *  第9-10关：双 boss + 高强度混合兵种
 *
 * @param levelId 1-10
 */
export function getWaveConfigs(levelId: number): WaveConfig[] {
  const d = (levelId - 1) / 9; // 0.0 ～ 1.0
  const countMul = 1 + d * 1.0; // 第10关敌人数量翻倍
  const intervalMul = Math.max(0.4, 1 - d * 0.5); // 间隔逐渐缩短（最低40%）

  function scale(spawn: typeof BASE_WAVE_CONFIGS[0]["enemies"]): WaveConfig["enemies"] {
    return spawn.map((s) => ({
      ...s,
      count: Math.round(s.count * countMul),
      interval: +(s.interval * intervalMul).toFixed(1),
    }));
  }

  const configs = BASE_WAVE_CONFIGS.map((w) => ({
    preDelay: w.preDelay,
    enemies: scale(w.enemies),
  }));

  // 高级关卡扩展波数
  if (levelId >= 5) {
    configs.push({
      preDelay: 3,
      enemies: scale([
        { type:"basic", count:5, interval:0.8 },
        { type:"fast", count:4, interval:0.7 },
        { type:"sniper", count:3, interval:1.0 },
      ]),
    });
  }

  if (levelId >= 7) {
    configs.push({
      preDelay: 3,
      enemies: scale([
        { type:"tank", count:4, interval:1.2 },
        { type:"sniper", count:3, interval:0.8 },
        { type:"boss", count:levelId >= 9 ? 2 : 1, interval:3.0 },
      ]),
    });
  }

  return configs;
}

// 旧兼容（默认第1关）
export const WAVE_CONFIGS = getWaveConfigs(1);

export const STARTING_GOLD = 250;
export const STARTING_LIVES = 20;

