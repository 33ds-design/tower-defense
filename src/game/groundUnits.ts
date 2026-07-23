import type { GameState, GroundUnit, GroundUnitType } from "./types";
import { GROUND_UNIT_STATS, TILE_SIZE } from "./config";
import { tileToPixel } from "./map";
import { genId } from "./state";

export function placeGroundUnit(
  state: GameState,
  col: number,
  row: number,
  type: GroundUnitType
): GroundUnit | null {
  const stats = GROUND_UNIT_STATS[type];
  if (state.gold < stats.cost) return null;

  const pos = tileToPixel(col, row);
  const unit: GroundUnit = {
    id: genId(state),
    type,
    tileCol: col,
    tileRow: row,
    position: pos,
    hp: stats.hp,
    maxHp: stats.hp,
    defense: stats.defense,
    attack: stats.attack,
    attackSpeed: stats.attackSpeed,
    attackCooldown: 0,
    blockCount: stats.blockCount,
    blockedEnemies: [],
    cost: stats.cost,
    deploymentOrder: ++state.deploymentCounter,
  };

  state.gold -= stats.cost;
  state.groundUnits.push(unit);
  return unit;
}

export function updateGroundUnits(state: GameState, dt: number): void {
  for (const unit of state.groundUnits) {
    if (unit.hp <= 0) continue;

    // 1) 清理死敌
    unit.blockedEnemies = unit.blockedEnemies.filter((e) => e.alive);

    // 2) 阻挡数未满 → 扫描新敌人
    if (unit.blockedEnemies.length < unit.blockCount) {
      const tileCenter = tileToPixel(unit.tileCol, unit.tileRow);
      const contactDist = TILE_SIZE * 0.6;

      for (const enemy of state.enemies) {
        if (!enemy.alive) continue;
        if (enemy.attackRange > 0) continue;

        // 【修复】跳过已被自己阻挡的敌人，避免重复入列
        if (unit.blockedEnemies.includes(enemy)) continue;

        // 跳过已被其他地面单位阻挡的敌人
        if (state.groundUnits.some(
          (g) => g.id !== unit.id && g.blockedEnemies.includes(enemy)
        )) continue;

        const dx = enemy.position.x - tileCenter.x;
        const dy = enemy.position.y - tileCenter.y;
        if (Math.abs(dx) < contactDist && Math.abs(dy) < contactDist) {
          unit.blockedEnemies.push(enemy);
          if (unit.blockedEnemies.length >= unit.blockCount) break;
        }
      }
    }

    // 3) 交战
    if (unit.blockedEnemies.length > 0) {
      fight(state, unit, dt);
    }
  }

  state.groundUnits = state.groundUnits.filter((g) => g.hp > 0);
}

function fight(state: GameState, unit: GroundUnit, dt: number): void {
  // ── 地面单位攻击（对所有阻挡目标同时造成伤害）──
  unit.attackCooldown -= dt;
  if (unit.attackCooldown <= 0) {
    unit.attackCooldown += 1 / unit.attackSpeed;
    for (const enemy of unit.blockedEnemies) {
      if (!enemy.alive) continue;
      enemy.hp -= unit.attack;
      if (enemy.hp <= 0) {
        enemy.hp = 0;
        enemy.alive = false;
        state.gold += enemy.gold;
        state.waveEnemyKilled++;
      }
    }
    unit.blockedEnemies = unit.blockedEnemies.filter((e) => e.alive);
    if (unit.blockedEnemies.length === 0) return;
  }

  // ── 每个阻挡敌人各自反击 ──
  for (const enemy of unit.blockedEnemies) {
    if (!enemy.alive) continue;
    enemy.attackCooldown -= dt;
    if (enemy.attackCooldown <= 0) {
      enemy.attackCooldown += 1 / enemy.attackSpeed;
      const dmg = Math.max(1, enemy.attack - unit.defense);
      unit.hp -= dmg;
    }
  }
}

