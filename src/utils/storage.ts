// localStorage 工具函数

const STORAGE_KEYS = {
  USER: "td_user",
  PROGRESS: "td_progress",
} as const;

export interface UserData {
  username: string;
  createdAt: string;
}

export interface LevelProgress {
  worldId: number;
  levelId: number;
  stars: number; // 0-3
  completed: boolean;
}

export interface GameProgress {
  unlockedWorlds: number[]; // 已解锁的主关卡ID
  levels: LevelProgress[];
}

// 默认进度
function getDefaultProgress(): GameProgress {
  return {
    unlockedWorlds: [1], // 初始只解锁第一关
    levels: [],
  };
}

// 保存用户
export function saveUser(username: string): UserData {
  const user: UserData = {
    username,
    createdAt: new Date().toISOString(),
  };
  localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));

  // 首次登录初始化进度
  if (!localStorage.getItem(STORAGE_KEYS.PROGRESS)) {
    localStorage.setItem(STORAGE_KEYS.PROGRESS, JSON.stringify(getDefaultProgress()));
  }

  return user;
}

// 获取当前用户
export function getUser(): UserData | null {
  const raw = localStorage.getItem(STORAGE_KEYS.USER);
  return raw ? JSON.parse(raw) : null;
}

// 获取游戏进度
export function getProgress(): GameProgress {
  const raw = localStorage.getItem(STORAGE_KEYS.PROGRESS);
  return raw ? JSON.parse(raw) : getDefaultProgress();
}

// 保存进度
export function saveProgress(progress: GameProgress): void {
  localStorage.setItem(STORAGE_KEYS.PROGRESS, JSON.stringify(progress));
}

// 检查是否已登录
export function isLoggedIn(): boolean {
  return !!localStorage.getItem(STORAGE_KEYS.USER);
}

// 退出登录
export function logout(): void {
  localStorage.removeItem(STORAGE_KEYS.USER);
}

// 清除所有数据
export function clearAll(): void {
  localStorage.clear();
}
