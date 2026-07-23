import { useState, FormEvent, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { saveUser, isLoggedIn } from "../utils/storage";
import "./Login.css";

export default function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [checking, setChecking] = useState(true);
  const navigate = useNavigate();

  // 检查登录状态（在 useEffect 中，不能在渲染期间调用 navigate）
  useEffect(() => {
    if (isLoggedIn()) {
      navigate("/home", { replace: true });
    } else {
      setChecking(false);
    }
  }, [navigate]);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const name = username.trim();

    if (!name) {
      setError("请输入用户名");
      return;
    }

    if (name.length < 2) {
      setError("用户名至少2个字符");
      return;
    }

    // 模拟登录：保存用户数据
    saveUser(name);
    navigate("/home", { replace: true });
  }

  // 检查中显示加载状态，避免短暂黑屏
  if (checking) {
    return (
      <div className="login-container">
        <p style={{ color: "#00ff88", fontSize: 18, letterSpacing: 3 }}>加载中...</p>
      </div>
    );
  }

  return (
    <div className="login-container fade-in">
      <div className="login-title-area">
        <p className="login-subtitle pulse">S.C.P  ·  末 日 防 线</p>
        <h1 className="login-title glitch-text" data-text="废 土 防 线">
          废 土 防 线
        </h1>
        <p className="login-title-small">WASTELAND DEFENSE</p>
      </div>

      <form onSubmit={handleSubmit} className="login-card">
        <h2>身 份 认 证</h2>

        <div className="input-group">
          <label>指挥官代号</label>
          <input
            type="text"
            value={username}
            onChange={(e) => { setUsername(e.target.value); setError(""); }}
            placeholder="输入你的代号..."
            autoFocus
          />
        </div>

        <div className="input-group">
          <label>访问密钥</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="任意输入即可（模拟）"
          />
        </div>

        <div className="login-error">{error}</div>

        <div className="login-actions">
          <button type="submit" className="btn-neon">
            进 入 废 土
          </button>
          <span className="login-hint">← 模拟登录，无需真实账号</span>
        </div>
      </form>

      <div className="login-footer">
        v0.1.0  |  废土防线指挥部
      </div>
    </div>
  );
}
