import type { GameState, Enemy, EnemyType } from "./types";
import { ENEMY_STATS } from "./config";
import { genId } from "./state";

export function spawnEnemy(state: GameState, type: EnemyType): Enemy {
  const stats = ENEMY_STATS[type];
  const spawn = state.waypoints[0];
  const enemy: Enemy = {
    id: genId(state),
    type,
    hp: stats.hp,
    maxHp: stats.hp,
    speed: stats.speed,
    gold: stats.gold,
    position: { x: spawn.x, y: spawn.y },
    waypointIndex: 1,
    alive: true,
    slowTimer: 0,
    slowFactor: 0.5,
    reachedBase: false,
    attack: stats.attack,
    attackSpeed: stats.attackSpeed,
    attackRange: stats.attackRange,
    attackCooldown: 0,
    movePhaseTimer: 0,
  };
  state.enemies.push(enemy);
  return enemy;
}

/**
 * 每帧更新所有敌人
 *
 * sniper 特殊机制（攻击→移动1秒→再攻击）：
 *  攻击命中后 movePhaseTimer=1.0，期间只移动不攻击。
 *  movePhaseTimer 归零后才重新索敌。
 */
export function updateEnemies(state: GameState, dt: number): void {
  const allTargets = [
    ...state.towers.map((t) => ({ entity: t, isTower: true as const, pos: t.position, order: t.deploymentOrder, hp: t.hp })),
    ...state.groundUnits.map((g) => ({ entity: g, isTower: false as const, pos: g.position, order: g.deploymentOrder, hp: g.hp })),
  ];

  for (const enemy of state.enemies) {
    if (!enemy.alive) continue;
    if (enemy.reachedBase) continue;

    // sniper 移动阶段计时递减
    if (enemy.movePhaseTimer > 0) {
      enemy.movePhaseTimer -= dt;
    }

    // 减速
    if (enemy.slowTimer > 0) {
      enemy.slowTimer -= dt;
      if (enemy.slowTimer < 0) enemy.slowTimer = 0;
    }
    const speed = enemy.slowTimer > 0 ? enemy.speed * enemy.slowFactor : enemy.speed;

    // 被阻挡 → 不移动
    const blocked = state.groundUnits.some((g) => g.blockedEnemies.some((be) => be.id === enemy.id));
    if (blocked) continue;

    // ── 远程敌人（sniper）──
    if (enemy.attackRange > 0) {
      // 移动阶段：只管走路
      if (enemy.movePhaseTimer > 0) {
        moveTowardWaypoint(enemy, state, speed, dt);
        continue;
      }

      // 索敌
      let bestTarget: typeof allTargets[0] | null = null;
      let bestOrder = -1;
      for (const t of allTargets) {
        if (t.hp <= 0) continue;
        const dx = t.pos.x - enemy.position.x;
        const dy = t.pos.y - enemy.position.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist <= enemy.attackRange && t.order > bestOrder) {
          bestTarget = t;
          bestOrder = t.order;
        }
      }

      if (bestTarget) {
        // 攻击
        enemy.attackCooldown -= dt;
        if (enemy.attackCooldown <= 0) {
          enemy.attackCooldown += 1 / enemy.attackSpeed;
          // 造成伤害
          if (bestTarget.isTower) {
            const tower = state.towers.find((t) => t.id === (bestTarget!.entity as any).id);
            if (tower) tower.hp -= enemy.attack;
          } else {
            const unit = state.groundUnits.find((g) => g.id === (bestTarget!.entity as any).id);
            if (unit) unit.hp -= Math.max(1, enemy.attack - unit.defense);
          }
          // 攻击后进入1秒移动窗口
          enemy.movePhaseTimer = 1.0;
        }
        continue; // 攻击时不动
      }

      // 无目标 → 移动
      moveTowardWaypoint(enemy, state, speed, dt);
      continue;
    }

    // ── 近战敌人：正常移动 ──
    moveTowardWaypoint(enemy, state, speed, dt);
  }

  state.enemies = state.enemies.filter((e) => !(e.reachedBase && !e.alive));
  state.towers = state.towers.filter((t) => t.hp > 0);
}

/** 向路点移动 */
function moveTowardWaypoint(enemy: Enemy, state: GameState, speed: number, dt: number): void {
  const wp = state.waypoints[enemy.waypointIndex];
  if (!wp) {
    enemy.reachedBase = true;
      enemy.alive = false;
      state.lives--;
      state.waveEnemyKilled++;
    return;
  }
  const dx = wp.x - enemy.position.x;
  const dy = wp.y - enemy.position.y;
  const dist = Math.sqrt(dx * dx + dy * dy);
  if (dist < speed * dt) {
    enemy.position.x = wp.x;
    enemy.position.y = wp.y;
    enemy.waypointIndex++;
  } else {
    enemy.position.x += (dx / dist) * speed * dt;
    enemy.position.y += (dy / dist) * speed * dt;
  }
}

export function damageEnemy(state: GameState, enemy: Enemy, damage: number): boolean {
  if (!enemy.alive) return false;
  enemy.hp -= damage;
  if (enemy.hp <= 0) {
    enemy.hp = 0;
    enemy.alive = false;
    state.gold += enemy.gold;
    state.waveEnemyKilled++;
    return true;
  }
  return false;
}

export function slowEnemy(enemy: Enemy, duration: number): void {
  enemy.slowTimer = Math.max(enemy.slowTimer, duration);
}

export function findEnemiesInRange(
  state: GameState,
  center: { x: number; y: number },
  radius: number
): Enemy[] {
  return state.enemies.filter((e) => {
    if (!e.alive) return false;
    const dx = e.position.x - center.x;
    const dy = e.position.y - center.y;
    return dx * dx + dy * dy <= radius * radius;
  });
}

