import type { en } from './en';

export const zhHant: {
  [K in keyof typeof en]: (typeof en)[K] extends string
    ? string
    : { [P in keyof (typeof en)[K]]: string };
} = {
  tab: {
    tokens: 'Token',
  },
  energy: {
    resetA11y: '重置計數',
    settingsA11y: '設定',
    incrementA11y: '{{label}} 加一',
    decrementA11y: '{{label}} 減一',
  },
  energySettings: {
    title: '計數頁設定',
    pageName: '頁面名稱',
    pagePlaceholder: '計數',
    maxLabel: '計數上限',
    maxHint: '上限 {{min}}–{{max}} 點',
    cancel: '取消',
    save: '儲存',
    cancelA11y: '取消',
    saveA11y: '儲存設定',
  },
  token: {
    resetA11y: '重置 Token 數量',
    settingsA11y: 'Token 設定',
    addA11y: '新增 Token',
    addPlaceholder: '輸入名稱',
    addSubmit: '加入',
    addSubmitA11y: '加入 Token',
    addCancel: '取消',
    addCancelA11y: '取消新增 Token',
    settingsTitle: 'Token 設定',
    managePresets: '管理組合',
    presetSwitchHint: '切換組合用標題列下拉；只會換 Token 列表與數量。',
    newPresetPlaceholder: '新組合名稱',
    addPreset: '新增',
    addPresetA11y: '新增組合',
    tokensInPreset: '此組合的 Token',
    tokensInPresetNamed: '此組合的 Token：{{name}}',
    noTokensYet: '尚無 Token',
    remove: '移除',
    removeA11y: '移除 {{name}}',
    done: '完成',
    doneA11y: '完成',
  },
  preset: {
    defaultName: '預設組',
    dropdownA11y: '目前組合 {{name}}，點擊選擇',
    activeInUse: '使用中 · {{count}} 個 Token',
    tokenCount: '{{count}} 個 Token',
    rename: '改名',
    renameA11y: '改名 {{name}}',
    delete: '刪除',
    deleteA11y: '刪除組合 {{name}}',
    deleteTitle: '刪除組合？',
    deleteMessage: '確定刪除「{{name}}」？組合內嘅 Token 與數量會一併移除。',
    cancel: '取消',
  },
  tokenRow: {
    editNameA11y: '編輯 {{name}} 名稱',
    incrementA11y: '{{name}} 加一',
    decrementA11y: '{{name}} 減一',
  },
};
