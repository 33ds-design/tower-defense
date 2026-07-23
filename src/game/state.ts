import type { GameState } from "./types";
import {
  MAP_DATA, COLS, ROWS, TILE_SIZE, WAYPOINTS,
  getWaveConfigs, STARTING_GOLD, STARTING_LIVES,
} from "./config";

export function createGameState(levelId: number = 1): GameState {
  const configs = getWaveConfigs(levelId);

  return {
    map: MAP_DATA.map((row) => [...row]),
    cols: COLS,
    rows: ROWS,
    tileSize: TILE_SIZE,
    waypoints: WAYPOINTS.map((wp) => ({ ...wp })),

    enemies: [],
    towers: [],
    groundUnits: [],
    projectiles: [],

    gold: STARTING_GOLD,
    lives: STARTING_LIVES,
    maxLives: STARTING_LIVES,

    currentWave: 0,
    waveConfigs: configs,
    waveSpawnQueue: [],
    waveSpawnTimer: 0,
    waveActive: false,

    waveEnemyTotal: 0,
    waveEnemyKilled: 0,

    status: "preparing",
    selectedTowerType: null,
    selectedGroundType: null,

    deploymentCounter: 0,

    timeScale: 1,
    nextId: 1,
    time: 0,
  };
}

export function genId(state: GameState): number {
  return state.nextId++;
}
