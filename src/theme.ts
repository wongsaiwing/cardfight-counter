/**
 * 全 App 共用嘅黑白單色主題。
 * 語義角色保持不變（accent = 重點、gold = 後攻徽章…），全部映射到黑白灰。
 */

export const colors = {
  bg: '#000000',
  surface: '#101010',
  surfaceAlt: '#1c1c1c',
  border: '#2f2f2f',
  text: '#ffffff',
  textDim: '#8f8f8f',
  /** 重點色（主按鈕背景、進度條、啟用中 Tab）——白色 */
  accent: '#ffffff',
  accentSoft: '#262626',
  /** 後攻徽章 */
  gold: '#ffffff',
  /** 已加入標記（✓） */
  success: '#ffffff',
  disabled: '#3a3a3a',
  /** 危險/醒目按鈕邊框 */
  danger: '#ffffff',
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
};

export const radius = {
  sm: 8,
  md: 14,
  lg: 22,
};
