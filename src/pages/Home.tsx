import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getUser, getProgress, logout } from "../utils/storage";
import type { UserData, GameProgress } from "../utils/storage";
import "./Home.css";

// 主关卡数据
const WORLDS = [
  {
    id: 1,
    name: "辐射废墟",
    enName: "RADIATED RUINS",
    description: "核战后的城市废墟，变异生物横行",
    color: "#00ff88",
    unlocked: true,
  },
  {
    id: 2,
    name: "机械坟场",
    enName: "MECH GRAVEYARD",
    description: "废弃工厂区，失控的AI机械在巡逻",
    color: "#ff6a00",
    unlocked: false,
  },
  {
    id: 3,
    name: "深渊裂谷",
    enName: "ABYSSAL RIFT",
    description: "地壳断裂带，地底未知生物涌出",
    color: "#cc44ff",
    unlocked: false,
  },
  {
    id: 4,
    name: "终末要塞",
    enName: "FINAL BASTION",
    description: "最后的堡垒，敌人倾巢而出",
    color: "#ff3355",
    unlocked: false,
  },
];

export default function Home() {
  const [user, setUser] = useState<UserData | null>(null);
  const [progress, setProgress] = useState<GameProgress | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const u = getUser();
    if (!u) {
      navigate("/login", { replace: true });
      return;
    }
    setUser(u);
    setProgress(getProgress());
  }, [navigate]);

  function handleLogout() {
    logout();
    navigate("/login", { replace: true });
  }

  function handleWorldClick(world: (typeof WORLDS)[0]) {
    if (!world.unlocked) return;
    navigate(`/levels/${world.id}`);
  }

  if (!user || !progress) return null;

  // 更新关卡解锁状态
  const worlds = WORLDS.map((w) => ({
    ...w,
    unlocked: progress.unlockedWorlds.includes(w.id),
  }));

  return (
    <div className="home-container fade-in">
      {/* 顶部栏 */}
      <header className="home-header">
        <div className="header-left">
          <span className="header-logo">废土防线</span>
          <span className="header-divider">|</span>
          <span className="header-sub">WASTELAND DEFENSE COMMAND</span>
        </div>
        <div className="header-right">
          <span className="header-user">
            <span className="user-icon">&#9673;</span>
            {user.username}
          </span>
          <button className="btn-logout" onClick={handleLogout}>
            注销
          </button>
        </div>
      </header>

      {/* 主内容 */}
      <main className="home-main">
        <div className="home-title-area">
          <h2 className="home-section-title">选 择 战 区</h2>
          <p className="home-section-desc">指挥官，请选择你要进入的战场</p>
        </div>

        {/* 关卡网格 - 2x2 */}
        <div className="worlds-grid">
          {worlds.map((world) => (
            <div
              key={world.id}
              className={`world-card ${world.unlocked ? "unlocked" : "locked"}`}
              style={{ "--accent": world.color } as React.CSSProperties}
              onClick={() => handleWorldClick(world)}
            >
              {/* 锁定覆盖层 */}
              {!world.unlocked && (
                <div className="world-lock-overlay">
                  <span className="lock-icon">&#128274;</span>
                  <span className="lock-text">未解锁</span>
                </div>
              )}

              {/* 关卡编号 */}
              <div className="world-number">0{world.id}</div>

              {/* 关卡信息 */}
              <div className="world-info">
                <h3 className="world-name">{world.name}</h3>
                <p className="world-en">{world.enName}</p>
                <p className="world-desc">{world.description}</p>
              </div>

              {/* 底部装饰条 */}
              <div className="world-bar" />

              {/* 进入提示 */}
              {world.unlocked && (
                <div className="world-enter-hint">
                  进入战区 &#8594;
                </div>
              )}
            </div>
          ))}
        </div>
      </main>

      {/* 底部状态栏 */}
      <footer className="home-footer">
        <span>已完成关卡: {progress.levels.filter((l) => l.completed).length} / 40</span>
        <span>解锁战区: {progress.unlockedWorlds.length} / 4</span>
        <span>废土防线 v0.1.0</span>
      </footer>
    </div>
  );
}
