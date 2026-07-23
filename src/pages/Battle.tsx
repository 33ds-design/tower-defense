import { useState, useRef, useCallback, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getUser, getProgress, saveProgress } from "../utils/storage";
import type { GameState, TowerType, GroundUnitType } from "../game/types";
import { createGameState } from "../game/state";
import { getMapDefinition } from "../game/config";
import GameCanvas from "../components/GameCanvas";
import GameHUD from "../components/GameHUD";
import UnitInfoPanel from "../components/UnitInfoPanel";

export default function Battle() {
  const { worldId, levelId } = useParams<{ worldId: string; levelId: string }>();
  const navigate = useNavigate();
  const wId = Number(worldId) || 1;
  const lId = Number(levelId) || 1;

  const gameStateRef = useRef<GameState | null>(null);
  const [hudState, setHudState] = useState<GameState | null>(null);
  const [selectedTower, setSelectedTower] = useState<TowerType | null>(null);
  const [selectedGround, setSelectedGround] = useState<GroundUnitType | null>(null);
  const savedRef = useRef(false);

  useEffect(() => {
    const mapDef = getMapDefinition(lId);
    const state = createGameState(lId);
    state.map = mapDef.mapData.map((row) => [...row]);
    state.waypoints = mapDef.waypoints.map((wp) => ({ ...wp }));
    gameStateRef.current = state;
    setHudState(state);
    savedRef.current = false;
  }, [lId]);

  // 通关自动存档
  useEffect(() => {
    if (hudState?.status === "won") {
      saveLevelProgress(wId, lId, 3);
    }
  }, [hudState?.status, wId, lId]);

  function saveLevelProgress(world: number, level: number, stars: number) {
    if (savedRef.current) return;
    savedRef.current = true;

    const progress = getProgress();
    const existing = progress.levels.find(
      (l) => l.worldId === world && l.levelId === level
    );
    if (existing) {
      existing.stars = Math.max(existing.stars, stars);
      existing.completed = true;
    } else {
      progress.levels.push({ worldId: world, levelId: level, stars, completed: true });
    }
    saveProgress(progress);
  }

  const handleStateChange = useCallback((state: GameState) => {
    setHudState({
      ...state,
      enemies: [...state.enemies],
      towers: [...state.towers],
      groundUnits: [...state.groundUnits],
      projectiles: [...state.projectiles],
      waveSpawnQueue: [...state.waveSpawnQueue],
    });
  }, []);

  const handleStart = useCallback(() => {
    if (gameStateRef.current) {
      gameStateRef.current.status = "playing";
      handleStateChange(gameStateRef.current);
    }
  }, [handleStateChange]);

  const handleRestart = useCallback(() => {
    const mapDef = getMapDefinition(lId);
    const state = createGameState(lId);
    state.map = mapDef.mapData.map((row) => [...row]);
    state.waypoints = mapDef.waypoints.map((wp) => ({ ...wp }));
    state.status = "playing";
    gameStateRef.current = state;
    setSelectedTower(null);
    setSelectedGround(null);
    setHudState(state);
    savedRef.current = false;
  }, [lId]);

  const handleNextLevel = useCallback(() => {
    const nextId = lId + 1;
    if (nextId > 10) {
      navigate(`/levels/${worldId}`);
      return;
    }
    navigate(`/battle/${worldId}/${nextId}`);
  }, [navigate, worldId, lId]);

  const handleBack = useCallback(() => {
    navigate(`/levels/${worldId}`);
  }, [navigate, worldId]);

  const handleSelectTower = useCallback((type: TowerType | null) => {
    setSelectedTower(type);
    if (type) setSelectedGround(null);
  }, []);

  const handleSelectGround = useCallback((type: GroundUnitType | null) => {
    setSelectedGround(type);
    if (type) setSelectedTower(null);
  }, []);

  const handleCancelSelection = useCallback(() => {
    setSelectedTower(null);
    setSelectedGround(null);
    if (gameStateRef.current) {
      gameStateRef.current.timeScale = 1;
    }
  }, []);

  if (!getUser()) {
    navigate("/login", { replace: true });
    return null;
  }

  const isSelecting = selectedTower || selectedGround;

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100vh", background: "#0a0f0a", overflow: "hidden" }}>
      <div style={{
        padding: "4px 12px", background: "#050805", borderBottom: "1px solid #1a2a1a",
        display: "flex", alignItems: "center", justifyContent: "space-between",
      }}>
        <span style={{ color: "#00ff88", fontFamily: "monospace", fontSize: 12 }}>
          废土防线 · 战区 {worldId} · 第 {levelId} 波
        </span>
        <span style={{ color: "#555", fontFamily: "monospace", fontSize: 10 }}>
          地图: 辐射废墟 #{levelId}
          {isSelecting && (
            <span style={{ color: "#ffaa00", marginLeft: 8 }}>⏸ 减速70%</span>
          )}
        </span>
      </div>

      <GameHUD
        gameState={hudState}
        onSelectTower={handleSelectTower}
        onSelectGround={handleSelectGround}
        onStart={handleStart}
        onRestart={handleRestart}
        onBack={handleBack}
        selectedTower={selectedTower}
        selectedGround={selectedGround}
        onNextLevel={handleNextLevel}
        hasNextLevel={lId < 10}
      />

      <div style={{ flex: 1, display: "flex", justifyContent: "center", alignItems: "center", background: "#050805", position: "relative" }}>
        <GameCanvas
          selectedTower={selectedTower}
          selectedGround={selectedGround}
          onStateChange={handleStateChange}
          gameStateRef={gameStateRef}
          gameStatus={hudState?.status ?? "preparing"}
        />

        {isSelecting && (
          <UnitInfoPanel
            selectedTower={selectedTower}
            selectedGround={selectedGround}
            onCancel={handleCancelSelection}
          />
        )}
      </div>
    </div>
  );
}
