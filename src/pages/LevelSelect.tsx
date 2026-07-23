import { useParams, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { getUser, getProgress } from "../utils/storage";
import Encyclopedia from "../components/Encyclopedia";
import "./LevelSelect.css";

// 主关卡信息
const WORLD_INFO: Record<number, { name: string; color: string }> = {
  1: { name: "辐射废墟", color: "#00ff88" },
  2: { name: "机械坟场", color: "#ff6a00" },
  3: { name: "深渊裂谷", color: "#cc44ff" },
  4: { name: "终末要塞", color: "#ff3355" },
};

// 生成10个子关卡
function generateLevels(worldId: number) {
  return Array.from({ length: 10 }, (_, i) => ({
    id: i + 1,
    worldId,
    name: `第 ${i + 1} 波`,
    number: i + 1,
  }));
}

export default function LevelSelect() {
  const { worldId } = useParams<{ worldId: string }>();
  const navigate = useNavigate();
  const wId = Number(worldId);
  const world = WORLD_INFO[wId];
  const levels = generateLevels(wId);

  const [progress] = useState(() => getProgress());
  const [showEncyclopedia, setShowEncyclopedia] = useState(false);

  useEffect(() => {
    if (!getUser()) {
      navigate("/login", { replace: true });
    }
  }, [navigate]);

  if (!world) {
    return (
      <div className="level-container">
        <p className="level-error">未知战区</p>
        <button className="btn-neon" onClick={() => navigate("/home")}>
          返回
        </button>
      </div>
    );
  }

  // 获取已通关的最高关卡号
  const completedLevels = progress.levels
    .filter((l) => l.worldId === wId && l.completed)
    .map((l) => l.levelId);

  const maxCompleted = completedLevels.length > 0 ? Math.max(...completedLevels) : 0;
  // 下一关解锁：已通关的最后一关+1（或第1关始终解锁）
  const unlockedUpTo = Math.max(1, maxCompleted + 1);

  function handleLevelClick(levelNum: number, unlocked: boolean) {
    if (!unlocked) return;
    navigate(`/battle/${worldId}/${levelNum}`);
  }

  function getStarDisplay(levelId: number): string {
    const lp = progress.levels.find(
      (l) => l.worldId === wId && l.levelId === levelId
    );
    if (!lp || !lp.completed) return "";
    return "★".repeat(lp.stars);
  }

  return (
    <div className="level-container fade-in">
      {/* 顶部操作栏 */}
      <div className="level-top-row">
        <button className="level-back" onClick={() => navigate("/home")}>
          &#8592; 返回战区选择
        </button>
        <button className="level-encyclopedia-btn" onClick={() => setShowEncyclopedia(true)}>
          📖 图鉴
        </button>
      </div>

      {/* 标题 */}
      <div className="level-header">
        <h2 className="level-world-name" style={{ color: world.color }}>
          {world.name}
        </h2>
        <p className="level-world-sub">选择波次进入战斗</p>
      </div>

      {/* 进度条 */}
      <div className="level-progress-bar">
        <div
          className="level-progress-fill"
          style={{
            width: `${(completedLevels.length / 10) * 100}%`,
            background: world.color,
          }}
        />
        <span className="level-progress-text">
          {completedLevels.length} / 10 已通关
        </span>
      </div>

      {/* 关卡列表 */}
      <div className="level-grid">
        {levels.map((level) => {
          const unlocked = level.number <= unlockedUpTo;
          const completed = completedLevels.includes(level.number);
          const stars = getStarDisplay(level.number);

          return (
            <div
              key={level.id}
              className={`level-card ${unlocked ? "unlocked" : "locked"} ${completed ? "completed" : ""}`}
              style={{ "--accent": world.color } as React.CSSProperties}
              onClick={() => handleLevelClick(level.number, unlocked)}
            >
              <div className="level-number">
                {unlocked ? level.number : <span className="lock-small">&#128274;</span>}
              </div>
              <div className="level-name">{level.name}</div>
              {stars && <div className="level-stars">{stars}</div>}
              {!unlocked && <div className="level-status">未解锁</div>}
              {completed && !stars && <div className="level-status completed-status">已通关</div>}
            </div>
          );
        })}
      </div>

      {/* 图鉴弹窗 */}
      {showEncyclopedia && <Encyclopedia onClose={() => setShowEncyclopedia(false)} />}
    </div>
  );
}
