/**
 * 图鉴数据模块
 * 从 config.ts 中提取所有实体数据，确保数值一一对应
 */
import {
  TOWER_STATS, GROUND_UNIT_STATS, ENEMY_STATS,
} from "./config";
import type { TowerType, EnemyType, GroundUnitType } from "./types";

// ═══════════════════════════════════════════
// 敌人图鉴条目
// ═══════════════════════════════════════════
export interface EnemyEntry {
  key: EnemyType;
  name: string;
  description: string;
  icon: string;
  stats: {
    label: string;
    value: string | number;
  }[];
}

export const ENEMY_ENTRIES: EnemyEntry[] = [
  {
    key: "basic",
    name: "辐射工蚁",
    description: "最常见的变异生物，数量众多但脆弱",
    icon: "#88ff88",
    stats: [
      { label: "生命值", value: ENEMY_STATS.basic.hp },
      { label: "移速", value: ENEMY_STATS.basic.speed },
      { label: "攻击力", value: ENEMY_STATS.basic.attack },
      { label: "攻速", value: ENEMY_STATS.basic.attackSpeed },
      { label: "攻击类型", value: "近战" },
      { label: "赏金", value: ENEMY_STATS.basic.gold },
    ],
  },
  {
    key: "fast",
    name: "疾行猎犬",
    description: "高速移动的变异犬，能快速突破防线",
    icon: "#ffdd44",
    stats: [
      { label: "生命值", value: ENEMY_STATS.fast.hp },
      { label: "移速", value: ENEMY_STATS.fast.speed },
      { label: "攻击力", value: ENEMY_STATS.fast.attack },
      { label: "攻速", value: ENEMY_STATS.fast.attackSpeed },
      { label: "攻击类型", value: "近战" },
      { label: "赏金", value: ENEMY_STATS.fast.gold },
    ],
  },
  {
    key: "tank",
    name: "重甲巨兽",
    description: "皮糙肉厚的重型单位，需要集火才能消灭",
    icon: "#ff8844",
    stats: [
      { label: "生命值", value: ENEMY_STATS.tank.hp },
      { label: "移速", value: ENEMY_STATS.tank.speed },
      { label: "攻击力", value: ENEMY_STATS.tank.attack },
      { label: "攻速", value: ENEMY_STATS.tank.attackSpeed },
      { label: "攻击类型", value: "近战" },
      { label: "赏金", value: ENEMY_STATS.tank.gold },
    ],
  },
  {
    key: "boss",
    name: "辐射领主",
    description: "最终兵器级的巨型变异体，极度危险",
    icon: "#ff2244",
    stats: [
      { label: "生命值", value: ENEMY_STATS.boss.hp },
      { label: "移速", value: ENEMY_STATS.boss.speed },
      { label: "攻击力", value: ENEMY_STATS.boss.attack },
      { label: "攻速", value: ENEMY_STATS.boss.attackSpeed },
      { label: "攻击类型", value: "近战" },
      { label: "赏金", value: ENEMY_STATS.boss.gold },
    ],
  },
  {
    key: "sniper",
    name: "幽影射手",
    description: "远程攻击单位，优先狙击最后部署的友方",
    icon: "#ff66aa",
    stats: [
      { label: "生命值", value: ENEMY_STATS.sniper.hp },
      { label: "移速", value: ENEMY_STATS.sniper.speed },
      { label: "攻击力", value: ENEMY_STATS.sniper.attack },
      { label: "攻速", value: ENEMY_STATS.sniper.attackSpeed },
      { label: "射程", value: ENEMY_STATS.sniper.attackRange },
      { label: "攻击类型", value: "远程" },
      { label: "赏金", value: ENEMY_STATS.sniper.gold },
    ],
  },
];

// ═══════════════════════════════════════════
// 友方图鉴条目
// ═══════════════════════════════════════════
export interface AllyEntry {
  key: TowerType | GroundUnitType;
  name: string;
  description: string;
  icon: string;
  category: "防御塔" | "地面单位";
  stats: {
    label: string;
    value: string | number;
  }[];
}

export const ALLY_ENTRIES: AllyEntry[] = [
  // ── 防御塔 ──
  {
    key: "arrow",
    name: TOWER_STATS.arrow.name,
    description: "基础单体防御塔，射速快，适合清理杂兵",
    icon: TOWER_STATS.arrow.color,
    category: "防御塔",
    stats: [
      { label: "生命值", value: TOWER_STATS.arrow.hp },
      { label: "攻击力", value: TOWER_STATS.arrow.damage },
      { label: "攻速", value: TOWER_STATS.arrow.fireRate },
      { label: "射程", value: TOWER_STATS.arrow.range },
      { label: "溅射范围", value: TOWER_STATS.arrow.splash || "无" },
      { label: "减速", value: TOWER_STATS.arrow.slow || "无" },
      { label: "造价", value: TOWER_STATS.arrow.cost },
    ],
  },
  {
    key: "cannon",
    name: TOWER_STATS.cannon.name,
    description: "范围攻击防御塔，造成溅射伤害，对付集群敌人",
    icon: TOWER_STATS.cannon.color,
    category: "防御塔",
    stats: [
      { label: "生命值", value: TOWER_STATS.cannon.hp },
      { label: "攻击力", value: TOWER_STATS.cannon.damage },
      { label: "攻速", value: TOWER_STATS.cannon.fireRate },
      { label: "射程", value: TOWER_STATS.cannon.range },
      { label: "溅射范围", value: TOWER_STATS.cannon.splash },
      { label: "减速", value: TOWER_STATS.cannon.slow || "无" },
      { label: "造价", value: TOWER_STATS.cannon.cost },
    ],
  },
  {
    key: "ice",
    name: TOWER_STATS.ice.name,
    description: "减速控制塔，降低敌人移速，打乱进攻节奏",
    icon: TOWER_STATS.ice.color,
    category: "防御塔",
    stats: [
      { label: "生命值", value: TOWER_STATS.ice.hp },
      { label: "攻击力", value: TOWER_STATS.ice.damage },
      { label: "攻速", value: TOWER_STATS.ice.fireRate },
      { label: "射程", value: TOWER_STATS.ice.range },
      { label: "溅射范围", value: TOWER_STATS.ice.splash || "无" },
      { label: "减速倍率", value: TOWER_STATS.ice.slow + "x" },
      { label: "造价", value: TOWER_STATS.ice.cost },
    ],
  },
  {
    key: "lightning",
    name: TOWER_STATS.lightning.name,
    description: "高伤害单体防御塔，爆发输出，但自身较脆弱",
    icon: TOWER_STATS.lightning.color,
    category: "防御塔",
    stats: [
      { label: "生命值", value: TOWER_STATS.lightning.hp },
      { label: "攻击力", value: TOWER_STATS.lightning.damage },
      { label: "攻速", value: TOWER_STATS.lightning.fireRate },
      { label: "射程", value: TOWER_STATS.lightning.range },
      { label: "溅射范围", value: TOWER_STATS.lightning.splash || "无" },
      { label: "减速", value: TOWER_STATS.lightning.slow || "无" },
      { label: "造价", value: TOWER_STATS.lightning.cost },
    ],
  },
  // ── 地面单位 ──
  {
    key: "guard",
    name: GROUND_UNIT_STATS.guard.name,
    description: "基础近战单位，攻防均衡，适合前期堵路",
    icon: GROUND_UNIT_STATS.guard.color,
    category: "地面单位",
    stats: [
      { label: "生命值", value: GROUND_UNIT_STATS.guard.hp },
      { label: "攻击力", value: GROUND_UNIT_STATS.guard.attack },
      { label: "攻速", value: GROUND_UNIT_STATS.guard.attackSpeed },
      { label: "防御值", value: GROUND_UNIT_STATS.guard.defense },
      { label: "抵挡数", value: GROUND_UNIT_STATS.guard.blockCount },
      { label: "造价", value: GROUND_UNIT_STATS.guard.cost },
    ],
  },
  {
    key: "heavy",
    name: GROUND_UNIT_STATS.heavy.name,
    description: "重装坦克，高血量高防御，能同时抵挡多个敌人",
    icon: GROUND_UNIT_STATS.heavy.color,
    category: "地面单位",
    stats: [
      { label: "生命值", value: GROUND_UNIT_STATS.heavy.hp },
      { label: "攻击力", value: GROUND_UNIT_STATS.heavy.attack },
      { label: "攻速", value: GROUND_UNIT_STATS.heavy.attackSpeed },
      { label: "防御值", value: GROUND_UNIT_STATS.heavy.defense },
      { label: "抵挡数", value: GROUND_UNIT_STATS.heavy.blockCount },
      { label: "造价", value: GROUND_UNIT_STATS.heavy.cost },
    ],
  },
];
