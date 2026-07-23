import type { GameState, Tower, TowerType, Enemy } from "./types";
import { TOWER_STATS, HEAL_AMOUNT } from "./config";
import { tileToPixel } from "./map";
import { genId } from "./state";

export function placeTower(
  state: GameState,
  col: number,
  row: number,
  type: TowerType
): Tower | null {
  const stats = TOWER_STATS[type];
  if (state.gold < stats.cost) return null;

  const pos = tileToPixel(col, row);
  const tower: Tower = {
    id: genId(state),
    type,
    tileCol: col,
    tileRow: row,
    position: pos,
    damage: stats.damage,
    range: stats.range,
    fireRate: stats.fireRate,
    cooldown: 0,
    target: null,
    splash: stats.splash,
    slow: stats.slow,
    cost: stats.cost,
    hp: stats.hp,
    maxHp: stats.hp,
    deploymentOrder: ++state.deploymentCounter,
  };

  state.gold -= stats.cost;
  state.towers.push(tower);
  return tower;
}

export function updateTowers(state: GameState, dt: number): void {
  const aliveEnemies = state.enemies.filter((e) => e.alive);

  for (const tower of state.towers) {
    if (tower.hp <= 0) continue;

    // ── 医疗塔：治疗逻辑 ──
    if (tower.type === "healer") {
      tower.cooldown -= dt;
      if (tower.cooldown <= 0) {
        tower.cooldown += 1 / tower.fireRate;
        healFriendlies(state, tower);
      }
      continue;
    }

    // ── 攻击塔：索敌 + 射击 ──
    tower.cooldown -= dt;

    if (tower.target && !tower.target.alive) tower.target = null;
    if (tower.target) {
      const dx = tower.target.position.x - tower.position.x;
      const dy = tower.target.position.y - tower.position.y;
      if (dx * dx + dy * dy > tower.range * tower.range) tower.target = null;
    }

    if (!tower.target) {
      let closest: Enemy | null = null;
      let closestDist = Infinity;
      for (const enemy of aliveEnemies) {
        const dx = enemy.position.x - tower.position.x;
        const dy = enemy.position.y - tower.position.y;
        const dist = dx * dx + dy * dy;
        if (dist <= tower.range * tower.range && dist < closestDist) {
          closest = enemy;
          closestDist = dist;
        }
      }
      tower.target = closest;
    }

    if (tower.target && tower.cooldown <= 0) {
      const fireInterval = 1 / tower.fireRate;
      tower.cooldown += fireInterval;

      state.projectiles.push({
        id: genId(state),
        position: { x: tower.position.x, y: tower.position.y },
        target: tower.target,
        damage: tower.damage,
        speed: 400,
        splash: tower.splash,
        slow: tower.slow,
      });
    }
  }

  state.towers = state.towers.filter((t) => t.hp > 0);
}

/**
 * 医疗塔治疗：找范围内血量百分比最低的友军
 * 优先治疗地面单位（前排抗伤），其次塔
 */
function healFriendlies(state: GameState, healer: Tower): void {
  const candidates: { entity: { hp: number; maxHp: number }; isGround: boolean }[] = [];

  for (const unit of state.groundUnits) {
    if (unit.hp <= 0 || unit.hp >= unit.maxHp) continue;
    const dx = unit.position.x - healer.position.x;
    const dy = unit.position.y - healer.position.y;
    if (dx * dx + dy * dy <= healer.range * healer.range) {
      candidates.push({ entity: unit, isGround: true });
    }
  }

  for (const tower of state.towers) {
    if (tower.id === healer.id) continue;
    if (tower.hp <= 0 || tower.hp >= tower.maxHp) continue;
    const dx = tower.position.x - healer.position.x;
    const dy = tower.position.y - healer.position.y;
    if (dx * dx + dy * dy <= healer.range * healer.range) {
      candidates.push({ entity: tower, isGround: false });
    }
  }

  if (candidates.length === 0) return;

  // 优先地面单位，再按血量%升序
  candidates.sort((a, b) => {
    if (a.isGround !== b.isGround) return a.isGround ? -1 : 1;
    return (a.entity.hp / a.entity.maxHp) - (b.entity.hp / b.entity.maxHp);
  });

  const target = candidates[0].entity;
  target.hp = Math.min(target.maxHp, target.hp + HEAL_AMOUNT);
}
