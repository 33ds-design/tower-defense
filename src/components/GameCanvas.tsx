import { useRef, useEffect, useCallback } from "react";
import type { GameState, DragDeploy } from "../game/types";
import { createGameState } from "../game/state";
import { gameLoop } from "../game/loop";
import { canPlaceTower, canPlaceGroundUnit, pixelToTile } from "../game/map";
import { placeTower } from "../game/towers";
import { placeGroundUnit } from "../game/groundUnits";
import { CANVAS_WIDTH, CANVAS_HEIGHT, TOWER_STATS, GROUND_UNIT_STATS } from "../game/config";

interface Props {
  selectedTower: string | null;
  selectedGround: string | null;
  onStateChange: (state: GameState) => void;
  gameStateRef: React.MutableRefObject<GameState | null>;
  gameStatus: string;
}

const REFUND_RATE = 0.6;

export default function GameCanvas({
  selectedTower,
  selectedGround,
  onStateChange,
  gameStateRef,
  gameStatus,
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef<number>(0);
  const lastTimeRef = useRef<number>(0);
  const hudTickRef = useRef<number>(0);
  const dragRef = useRef<DragDeploy | null>(null);

  useEffect(() => {
    if (!gameStateRef.current) {
      gameStateRef.current = createGameState();
      onStateChange(gameStateRef.current);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (gameStateRef.current) {
      gameStateRef.current.selectedTowerType = selectedTower as any;
      gameStateRef.current.selectedGroundType = selectedGround as any;
      gameStateRef.current.timeScale = (selectedTower || selectedGround) ? 0.3 : 1;
    }
    dragRef.current = null;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedTower, selectedGround]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const stateRef = gameStateRef;
    const onChange = onStateChange;
    const drag = dragRef;

    function tick(now: number) {
      if (lastTimeRef.current === 0) lastTimeRef.current = now;
      const dt = Math.min(now - lastTimeRef.current, 50);
      lastTimeRef.current = now;

      if (stateRef.current) {
        gameLoop(stateRef.current, ctx!, dt, drag);
        hudTickRef.current += dt;
        if (hudTickRef.current > 200) {
          hudTickRef.current = 0;
          onChange(stateRef.current);
        }
      }

      rafRef.current = requestAnimationFrame(tick);
    }

    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [gameStateRef, onStateChange]);

  const getCoords = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { px: 0, py: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      px: (e.clientX - rect.left) * (CANVAS_WIDTH / rect.width),
      py: (e.clientY - rect.top) * (CANVAS_HEIGHT / rect.height),
    };
  }, []);

  const isValidPlacement = useCallback((col: number, row: number, isTower: boolean): boolean => {
    const state = gameStateRef.current;
    if (!state) return false;
    return isTower ? canPlaceTower(state, col, row) : canPlaceGroundUnit(state, col, row);
  }, [gameStateRef]);

  const doDeploy = useCallback((col: number, row: number, isTower: boolean, type: string) => {
    const state = gameStateRef.current;
    if (!state) return;
    if (isTower) {
      placeTower(state, col, row, type as any);
    } else {
      placeGroundUnit(state, col, row, type as any);
    }
    onStateChange(state);
    dragRef.current = null;
  }, [gameStateRef, onStateChange]);

  const handleMouseDown = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    if (gameStatus !== "playing") return;
    if (e.button !== 0) return;
    const state = gameStateRef.current;
    if (!state) return;

    const { px, py } = getCoords(e);

    if (dragRef.current) {
      const { col, row } = pixelToTile(px, py);
      if (isValidPlacement(col, row, dragRef.current.isTower)) {
        doDeploy(col, row, dragRef.current.isTower, dragRef.current.type);
      }
      dragRef.current = null;
      return;
    }

    if (state.selectedTowerType) {
      const s = TOWER_STATS[state.selectedTowerType];
      dragRef.current = {
        type: state.selectedTowerType,
        isTower: true,
        mouseX: px,
        mouseY: py,
        range: s.range,
        color: s.color,
      };
      return;
    }

    if (state.selectedGroundType) {
      const s = GROUND_UNIT_STATS[state.selectedGroundType];
      dragRef.current = {
        type: state.selectedGroundType,
        isTower: false,
        mouseX: px,
        mouseY: py,
        range: 32,
        color: s.color,
      };
      return;
    }
  }, [gameStatus, gameStateRef, getCoords, isValidPlacement, doDeploy]);

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!dragRef.current) return;
    const { px, py } = getCoords(e);
    dragRef.current.mouseX = px;
    dragRef.current.mouseY = py;
  }, [getCoords]);

  const handleMouseUp = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!dragRef.current) return;
    const { px, py } = getCoords(e);
    const { col, row } = pixelToTile(px, py);
    if (isValidPlacement(col, row, dragRef.current.isTower)) {
      doDeploy(col, row, dragRef.current.isTower, dragRef.current.type);
    } else {
      dragRef.current = null;
    }
  }, [getCoords, isValidPlacement, doDeploy]);

  const handleMouseLeave = useCallback(() => {
    dragRef.current = null;
  }, []);

  const handleContextMenu = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    if (gameStatus !== "playing") return;
    const state = gameStateRef.current;
    if (!state) return;

    const { px, py } = getCoords(e);
    const { col, row } = pixelToTile(px, py);

    const tower = state.towers.find((t) => t.tileCol === col && t.tileRow === row);
    if (tower) {
      state.gold += Math.floor(tower.cost * REFUND_RATE);
      tower.hp = 0;
      onStateChange(state);
      return;
    }

    const unit = state.groundUnits.find((g) => g.tileCol === col && g.tileRow === row);
    if (unit) {
      state.gold += Math.floor(unit.cost * REFUND_RATE);
      unit.hp = 0;
      onStateChange(state);
    }
  }, [gameStatus, gameStateRef, getCoords, onStateChange]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") dragRef.current = null;
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const cursor = dragRef.current ? "grabbing" : selectedGround || selectedTower ? "grab" : "default";

  return (
    <canvas
      ref={canvasRef}
      width={CANVAS_WIDTH}
      height={CANVAS_HEIGHT}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseLeave}
      onContextMenu={handleContextMenu}
      style={{
        width: "100%",
        maxWidth: CANVAS_WIDTH,
        height: "auto",
        aspectRatio: `${CANVAS_WIDTH} / ${CANVAS_HEIGHT}`,
        display: "block",
        cursor,
        imageRendering: "pixelated",
      }}
    />
  );
}
