import type { GameState, TowerType, GroundUnitType } from "../game/types";
import { TOWER_STATS, GROUND_UNIT_STATS, STARTING_GOLD, STARTING_LIVES } from "../game/config";

interface Props {
  gameState: GameState | null;
  onSelectTower: (type: TowerType | null) => void;
  onSelectGround: (type: GroundUnitType | null) => void;
  onStart: () => void;
  onRestart: () => void;
  onBack: () => void;
  selectedTower: TowerType | null;
  selectedGround: GroundUnitType | null;
  onNextLevel?: () => void;
  hasNextLevel?: boolean;
}

const TOWER_TYPES: TowerType[] = ["arrow","cannon","ice","lightning","healer"];
const GROUND_TYPES: GroundUnitType[] = ["guard", "heavy"];

export default function GameHUD({
  gameState,
  onSelectTower,
  onSelectGround,
  onStart,
  onRestart,
  onBack,
  selectedTower,
  selectedGround,
  onNextLevel,
  hasNextLevel,
}: Props) {
  const isPlaying = gameState?.status === "playing";
  const isPreparing = gameState?.status === "preparing";

  // 当前波次敌人计数：总数 - 已消灭 = 剩余
  const waveRemaining = gameState ? gameState.waveEnemyTotal - gameState.waveEnemyKilled : 0;
  const waveDisplay = gameState?.waveActive
    ? `${Math.max(0, waveRemaining)} / ${gameState.waveEnemyTotal}`
    : "0 / 0";

  return (
    <div style={styles.container}>
      {/* 顶部状态栏 */}
      <div style={styles.topBar}>
        <button style={styles.btnBack} onClick={onBack}>← 退出</button>
        <div style={styles.statsRow}>
          <StatBadge label="❤ 生命" value={gameState?.lives ?? STARTING_LIVES} color="#ff4444" />
          <StatBadge label="💰 金币" value={gameState?.gold ?? STARTING_GOLD} color="#ffaa00" />
          <StatBadge
            label="🌊 波次"
            value={gameState
              ? `${Math.min(gameState.currentWave + 1, gameState.waveConfigs.length)} / ${gameState.waveConfigs.length}`
              : "1 / 5"}
            color="#44aaff"
          />
          <StatBadge label="👾 波次敌人" value={waveDisplay} color="#ff8844" />
          <StatBadge label="🛡 地面" value={gameState?.groundUnits.filter((g) => g.hp > 0).length ?? 0} color="#88ccff" />
        </div>
        <div style={styles.statusArea}>
          {isPreparing && (
            <button style={styles.btnStart} onClick={onStart}>⚔ 开始战斗</button>
          )}
          {gameState?.status === "won" && (
            <>
              <div style={styles.resultWin}>🎉 胜利！</div>
              <button style={styles.btnRestart} onClick={onRestart}>🔄 重新开始</button>
              {hasNextLevel && onNextLevel && (
                <button style={styles.btnNextLevel} onClick={onNextLevel}>▶ 下一关</button>
              )}
            </>
          )}
          {gameState?.status === "lost" && (
            <>
              <div style={styles.resultLose}>💀 防线失守</div>
              <button style={styles.btnRestart} onClick={onRestart}>🔄 重新开始</button>
            </>
          )}
        </div>
      </div>

      {/* 底部选择面板 */}
      {(isPlaying || isPreparing) && (
        <div style={styles.panelsContainer}>
          {/* 塔选择 */}
          <div style={styles.panel}>
            <div style={styles.panelLabel}>🏰 防御塔（拖拽到草地放置）</div>
            <div style={styles.btnRow}>
              {TOWER_TYPES.map((type) => {
                const stats = TOWER_STATS[type];
                const canAfford = (gameState?.gold ?? 0) >= stats.cost;
                const isSelected = selectedTower === type;
                return (
                  <button
                    key={type}
                    style={{
                      ...styles.unitBtn,
                      borderColor: isSelected ? stats.color : "transparent",
                      opacity: isPlaying && canAfford ? 1 : isPlaying ? 0.4 : 0.5,
                      boxShadow: isSelected ? `0 0 10px ${stats.color}` : "none",
                    }}
                    onMouseDown={() => {
                      if (!isPlaying) return;
                      onSelectGround(null);
                      onSelectTower(isSelected ? null : type);
                    }}
                    disabled={isPlaying && !canAfford}
                    title={`${stats.name} | 伤害:${stats.damage} 射程:${stats.range} 生命:${stats.hp} 费用:${stats.cost}💰`}
                  >
                    <div style={{ ...styles.unitIcon, background: stats.color }} />
                    <div style={styles.unitLabel}>{stats.name}</div>
                    <div style={styles.unitCost}>{stats.cost}💰</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 分隔 */}
          <div style={styles.divider} />

          {/* 地面单位选择 */}
          <div style={styles.panel}>
            <div style={styles.panelLabel}>🛡 地面单位（拖拽到路径放置）</div>
            <div style={styles.btnRow}>
              {GROUND_TYPES.map((type) => {
                const stats = GROUND_UNIT_STATS[type];
                const canAfford = (gameState?.gold ?? 0) >= stats.cost;
                const isSelected = selectedGround === type;
                return (
                  <button
                    key={type}
                    style={{
                      ...styles.unitBtn,
                      borderColor: isSelected ? stats.color : "transparent",
                      opacity: isPlaying && canAfford ? 1 : isPlaying ? 0.4 : 0.5,
                      boxShadow: isSelected ? `0 0 10px ${stats.color}` : "none",
                    }}
                    onMouseDown={() => {
                      if (!isPlaying) return;
                      onSelectTower(null);
                      onSelectGround(isSelected ? null : type);
                    }}
                    disabled={isPlaying && !canAfford}
                    title={`${stats.name} | 攻击:${stats.attack} 防御:${stats.defense} 生命:${stats.hp} 阻挡:${stats.blockCount} 费用:${stats.cost}💰`}
                  >
                    <div style={{ ...styles.unitIcon, background: stats.color, borderRadius: 2 }} />
                    <div style={styles.unitLabel}>{stats.name}</div>
                    <div style={styles.unitCost}>{stats.cost}💰</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 取消选择 */}
          <button
            style={styles.btnCancel}
            onClick={() => { onSelectTower(null); onSelectGround(null); }}
          >
            ✕ 取消
          </button>
        </div>
      )}
    </div>
  );
}

function StatBadge({ label, value, color }: { label: string; value: string | number; color: string }) {
  return (
    <div style={styles.badge}>
      <span style={{ color, fontSize: 12 }}>{label}</span>
      <span style={styles.badgeValue}>{value}</span>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  container: { fontFamily: "'Courier New', monospace", color: "#ccc", userSelect: "none" },
  topBar: {
    display: "flex", alignItems: "center", justifyContent: "space-between",
    padding: "6px 12px", background: "#0a0f0a", borderBottom: "1px solid #1a2a1a",
    gap: 12, flexWrap: "wrap",
  },
  statsRow: { display: "flex", gap: 14 },
  badge: { display: "flex", flexDirection: "column", alignItems: "center", fontSize: 11, gap: 1 },
  badgeValue: { fontSize: 16, fontWeight: "bold", color: "#fff" },
  statusArea: { display: "flex", alignItems: "center", gap: 10 },
  btnBack: { background: "none", border: "1px solid #333", color: "#888", padding: "3px 10px", cursor: "pointer", fontFamily: "inherit", fontSize: 12 },
  btnStart: { background: "#00ff8822", border: "1px solid #00ff88", color: "#00ff88", padding: "6px 20px", cursor: "pointer", fontFamily: "inherit", fontSize: 14, fontWeight: "bold" },
  btnRestart: { background: "#ffaa0022", border: "1px solid #ffaa00", color: "#ffaa00", padding: "4px 14px", cursor: "pointer", fontFamily: "inherit", fontSize: 12 },
  btnNextLevel: { background: "#00ff8844", border: "1px solid #00ff88", color: "#00ff88", padding: "6px 20px", cursor: "pointer", fontFamily: "inherit", fontSize: 14, fontWeight: "bold" },
  resultWin: { color: "#00ff88", fontSize: 20, fontWeight: "bold" },
  resultLose: { color: "#ff3355", fontSize: 20, fontWeight: "bold" },
  panelsContainer: {
    position: "fixed", bottom: 0, left: 0, right: 0, zIndex: 200,
    display: "flex", alignItems: "center", justifyContent: "center",
    gap: 8, padding: "6px 12px", background: "#0a0f0a", borderTop: "1px solid #1a2a1a",
    flexWrap: "wrap",
  },
  panel: { display: "flex", flexDirection: "column", alignItems: "center", gap: 4 },
  panelLabel: { fontSize: 10, color: "#666", textTransform: "uppercase", letterSpacing: 1 },
  btnRow: { display: "flex", gap: 4 },
  unitBtn: {
    display: "flex", flexDirection: "column", alignItems: "center", gap: 2,
    padding: "4px 10px", background: "#111811", border: "2px solid transparent",
    borderRadius: 6, cursor: "pointer", color: "#ccc", fontFamily: "inherit",
    fontSize: 11, transition: "all 0.15s",
  },
  unitIcon: { width: 20, height: 20, borderRadius: 3 },
  unitLabel: { fontWeight: "bold", fontSize: 10 },
  unitCost: { fontSize: 10, color: "#ffaa00" },
  divider: { width: 1, height: 40, background: "#1a2a1a" },
  btnCancel: {
    background: "none", border: "1px solid #333", color: "#888",
    padding: "4px 10px", cursor: "pointer", fontFamily: "inherit",
    fontSize: 11, borderRadius: 6,
  },
};

