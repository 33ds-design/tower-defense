import { useState } from "react";
import { ENEMY_ENTRIES, ALLY_ENTRIES } from "../game/encyclopedia";
import "./Encyclopedia.css";

type Tab = "enemy" | "ally";

interface EncyclopediaProps {
  onClose: () => void;
}

export default function Encyclopedia({ onClose }: EncyclopediaProps) {
  const [tab, setTab] = useState<Tab>("enemy");

  return (
    <div className="encyclopedia-overlay fade-in" onClick={onClose}>
      <div className="encyclopedia-modal" onClick={(e) => e.stopPropagation()}>
        <div className="encyclopedia-top-bar">
          <h2 className="encyclopedia-title">📖 图鉴系统</h2>
          <button className="encyclopedia-close" onClick={onClose}>
            ✕
          </button>
        </div>

        <div className="encyclopedia-tabs">
          <button
            className={`encyclopedia-tab ${tab === "enemy" ? "active" : ""}`}
            onClick={() => setTab("enemy")}
          >
            ⚔️ 敌方单位
          </button>
          <button
            className={`encyclopedia-tab ${tab === "ally" ? "active" : ""}`}
            onClick={() => setTab("ally")}
          >
            🛡️ 友方单位
          </button>
        </div>

        {tab === "enemy" && (
          <div className="encyclopedia-content">
            <h3 className="encyclopedia-section-title">— 敌方单位图鉴 —</h3>
            <div className="encyclopedia-grid">
              {ENEMY_ENTRIES.map((entry) => (
                <div key={entry.key} className="encyclopedia-card enemy-card">
                  <div className="card-header">
                    <span
                      className="card-icon-dot"
                      style={{ background: entry.icon, boxShadow: `0 0 8px ${entry.icon}` }}
                    />
                    <span className="card-name">{entry.name}</span>
                    <span className="card-desc">{entry.description}</span>
                  </div>
                  <div className="card-stats">
                    {entry.stats.map((s) => (
                      <div key={s.label} className="stat-row">
                        <span className="stat-label">{s.label}</span>
                        <span className="stat-value">{s.value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === "ally" && (
          <div className="encyclopedia-content">
            {/* 防御塔 */}
            <h3 className="encyclopedia-section-title">— 防御塔 —</h3>
            <div className="encyclopedia-grid">
              {ALLY_ENTRIES.filter((e) => e.category === "防御塔").map((entry) => (
                <div key={entry.key} className="encyclopedia-card ally-card">
                  <div className="card-header">
                    <span
                      className="card-icon-dot"
                      style={{ background: entry.icon, boxShadow: `0 0 8px ${entry.icon}` }}
                    />
                    <span className="card-name">{entry.name}</span>
                    <span className="card-desc">{entry.description}</span>
                  </div>
                  <div className="card-stats">
                    {entry.stats.map((s) => (
                      <div key={s.label} className="stat-row">
                        <span className="stat-label">{s.label}</span>
                        <span className="stat-value">{s.value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {/* 地面单位 */}
            <h3 className="encyclopedia-section-title">— 地面单位 —</h3>
            <div className="encyclopedia-grid">
              {ALLY_ENTRIES.filter((e) => e.category === "地面单位").map((entry) => (
                <div key={entry.key} className="encyclopedia-card ally-card">
                  <div className="card-header">
                    <span
                      className="card-icon-dot"
                      style={{ background: entry.icon, boxShadow: `0 0 8px ${entry.icon}` }}
                    />
                    <span className="card-name">{entry.name}</span>
                    <span className="card-desc">{entry.description}</span>
                  </div>
                  <div className="card-stats">
                    {entry.stats.map((s) => (
                      <div key={s.label} className="stat-row">
                        <span className="stat-label">{s.label}</span>
                        <span className="stat-value">{s.value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
