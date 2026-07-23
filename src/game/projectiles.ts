import type { GameState } from "./types";
import { damageEnemy, slowEnemy, findEnemiesInRange } from "./enemies";

/**
 * 每帧更新所有弹丸：飞行 + 命中判定 + 溅射
 *
 * 飞行逻辑：
 *  弹丸追踪目标当前位置（不是预判），如果目标已死则移除弹丸。
 *
 * 命中判定：
 *  弹丸到达目标附近（距离 < 目标半径 + 弹丸一帧位移）即判定命中。
 *  这样处理比"弹丸到达目标坐标"更稳健，不会因高速弹丸穿模。
 */
export function updateProjectiles(state: GameState, dt: number): void {
  const toRemove: number[] = [];

  for (const proj of state.projectiles) {
    // 目标已死 → 弹丸消失
    if (!proj.target.alive) {
      toRemove.push(proj.id);
      continue;
    }

    // 向目标移动
    const dx = proj.target.position.x - proj.position.x;
    const dy = proj.target.position.y - proj.position.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    const move = proj.speed * dt;

    if (dist < move + 12) {
      // 命中！12px 是容差半径
      hitTarget(state, proj.target, proj.damage, proj.splash, proj.slow);

      // 溅射伤害
      if (proj.splash > 0) {
        const nearby = findEnemiesInRange(
          state,
          proj.target.position,
          proj.splash
        );
        for (const e of nearby) {
          if (e.id !== proj.target.id && e.alive) {
            // 溅射伤害为主伤害的 50%
            damageEnemy(state, e, Math.floor(proj.damage * 0.5));
            if (proj.slow > 0) slowEnemy(e, proj.slow);
          }
        }
      }

      toRemove.push(proj.id);
    } else {
      // 继续飞行
      proj.position.x += (dx / dist) * move;
      proj.position.y += (dy / dist) * move;
    }
  }

  // 清理已命中的弹丸
  state.projectiles = state.projectiles.filter(
    (p) => !toRemove.includes(p.id)
  );
}

function hitTarget(
  state: GameState,
  target: { id: number },
  damage: number,
  _splash: number,
  slow: number
) {
  const enemy = state.enemies.find((e) => e.id === target.id);
  if (!enemy) return;

  damageEnemy(state, enemy, damage);
  if (slow > 0) slowEnemy(enemy, slow);
}
