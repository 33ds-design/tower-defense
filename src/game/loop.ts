import type { GameState } from "./types";
import { updateEnemies, spawnEnemy } from "./enemies";
import { updateTowers } from "./towers";
import { updateProjectiles } from "./projectiles";
import { updateGroundUnits } from "./groundUnits";
import { render } from "./renderer";

/**
 * 主循环：每帧执行一次
 *
 * 执行顺序（v3）：
 *  0. 清理上帧死亡实体 ← 修复：确保波次检查前 array 干净
 *  1. 波次出怪 + 波次推进判定
 *  2. 敌人移动 + 远程攻击
 *  3. 地面单位交战
 *  4. 塔索敌/射击
 *  5. 弹丸飞行/命中
 *  6. 胜负判定
 *  7. 渲染
 */
export function gameLoop(
  state: GameState,
  ctx: CanvasRenderingContext2D,
  dt: number,
  dragRef?: React.MutableRefObject<import("./types").DragDeploy | null>
): void {
  if (state.status !== "playing") {
    render(ctx, state, dragRef);
    return;
  }

  const dtSec = (dt / 1000) * state.timeScale;
  state.time += dtSec;

  // 0) 清理上帧死亡实体（必须在波次检查前）
  state.enemies = state.enemies.filter((e) => e.alive);
  state.towers = state.towers.filter((t) => t.hp > 0);
  state.groundUnits = state.groundUnits.filter((g) => g.hp > 0);

  // 1) 波次管理
  updateWaves(state, dtSec);

  // 2) 敌人移动 + 远程攻击
  updateEnemies(state, dtSec);

  // 3) 地面单位交战
  updateGroundUnits(state, dtSec);

  // 4) 塔索敌 & 射击
  updateTowers(state, dtSec);

  // 5) 弹丸飞行 & 命中
  updateProjectiles(state, dtSec);

  // 6) 胜负判定
  checkWinLose(state);

  // 7) 渲染
  render(ctx, state, dragRef);
}

function updateWaves(state: GameState, dt: number): void {
  // 所有波次已完成 → 等待敌人清空
  if (state.currentWave >= state.waveConfigs.length) {
    if (state.enemies.length === 0) state.waveActive = false;
    return;
  }

  const config = state.waveConfigs[state.currentWave];

  // 启动新波次
  if (!state.waveActive && state.waveSpawnQueue.length === 0) {
    state.waveSpawnTimer = config.preDelay;
    state.waveActive = true;

    // 计算本波敌人总数
    let total = 0;
    for (const spawn of config.enemies) {
      for (let i = 0; i < spawn.count; i++) {
        state.waveSpawnQueue.push({
          type: spawn.type,
          delay: i === 0 ? 0 : spawn.interval,
        });
        total++;
      }
    }
    state.waveEnemyTotal = total;
    state.waveEnemyKilled = 0;
  }

  // 预备倒计时
  if (state.waveSpawnTimer > 0) {
    state.waveSpawnTimer -= dt;
    return;
  }

  // 出怪
  if (state.waveSpawnQueue.length > 0) {
    state.waveSpawnQueue[0].delay -= dt;
    if (state.waveSpawnQueue[0].delay <= 0) {
      const { type } = state.waveSpawnQueue.shift()!;
      spawnEnemy(state, type);
    }
  }

  // 波次推进判定：队列空 + 场上无敌（清理已在帧首完成）
  if (
    state.waveSpawnQueue.length === 0 &&
    state.enemies.length === 0 &&
    state.waveActive
  ) {
    state.currentWave++;
    state.waveActive = false;
  }
}

function checkWinLose(state: GameState): void {
  if (state.lives <= 0) {
    state.status = "lost";
    state.lives = 0;
    return;
  }
  if (
    state.currentWave >= state.waveConfigs.length &&
    state.waveSpawnQueue.length === 0 &&
    state.enemies.length === 0
  ) {
    state.status = "won";
  }
}

