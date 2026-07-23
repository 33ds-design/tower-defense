import { TILE_SIZE, COLS, ROWS } from "./config";
import type { GameState, Vector2 } from "./types";

export function pixelToTile(x: number, y: number) {
  return { col: Math.floor(x / TILE_SIZE), row: Math.floor(y / TILE_SIZE) };
}

export function tileToPixel(col: number, row: number): Vector2 {
  return { x: col * TILE_SIZE + TILE_SIZE / 2, y: row * TILE_SIZE + TILE_SIZE / 2 };
}

/** 判断瓦片是否可放置防御塔（必须为 GRASS 且未被占用） */
export function canPlaceTower(state: GameState, col: number, row: number): boolean {
  if (col < 0 || col >= COLS || row < 0 || row >= ROWS) return false;
  if (state.map[row][col] !== 1) return false;
  return !state.towers.some((t) => t.tileCol === col && t.tileRow === row);
}

/** 判断瓦片是否可放置地面单位（必须为 PATH 且未被其他地面单位占用） */
export function canPlaceGroundUnit(state: GameState, col: number, row: number): boolean {
  if (col < 0 || col >= COLS || row < 0 || row >= ROWS) return false;
  if (state.map[row][col] !== 0) return false;
  // PATH 上不能有塔，也不能有其他地面单位
  if (state.towers.some((t) => t.tileCol === col && t.tileRow === row)) return false;
  return !state.groundUnits.some((g) => g.tileCol === col && g.tileRow === row);
}

export function inBounds(x: number, y: number): boolean {
  return x >= 0 && x < COLS * TILE_SIZE && y >= 0 && y < ROWS * TILE_SIZE;
}
