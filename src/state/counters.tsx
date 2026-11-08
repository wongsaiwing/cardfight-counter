import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

import {
  type EnergyAction,
  type EnergyState,
  clampEnergy,
  energyReducer,
  initialEnergyState,
} from '../domain/energy';
import { type AppSettings, defaultAppSettings } from '../domain/settings';
import {
  addToken,
  changeTokenCount,
  removeToken,
  renameToken,
  resetTokenCounts,
  type Token,
} from '../domain/tokens';
import {
  SCHEMA_VERSION,
  loadPersistedState,
  savePersistedState,
  type PersistedState,
} from './storage';

/** undo 歷史最多保留嘅步數。 */
const HISTORY_LIMIT = 50;

interface EnergyHistory {
  present: EnergyState;
  past: EnergyState[];
}

type EnergyHistoryAction = EnergyAction | { type: 'undo' } | { type: 'replace'; state: EnergyState };

function historyReducer(
  state: EnergyHistory,
  action: EnergyHistoryAction,
  maxEnergy: number,
): EnergyHistory {
  switch (action.type) {
    case 'undo': {
      const previous = state.past[state.past.length - 1];
      if (previous === undefined) {
        return state;
      }
      return { present: previous, past: state.past.slice(0, -1) };
    }
    case 'replace':
      // 載入持久化狀態時使用；清空 undo 歷史。
      return { present: action.state, past: [] };
    default: {
      const next = energyReducer(state.present, action, maxEnergy);
      if (next === state.present) {
        // no-op（例如能量不足抽牌）唔會產生 undo 歷史。
        return state;
      }
      return {
        present: next,
        past: [...state.past.slice(-(HISTORY_LIMIT - 1)), state.present],
      };
    }
  }
}

interface CountersContextValue {
  energy: EnergyState;
  settings: AppSettings;
  updateSettings: (next: AppSettings) => void;
  canUndo: boolean;
  energyDispatch: (action: EnergyAction) => void;
  resetEnergy: () => void;
  undo: () => void;
  tokens: Token[];
  addTokenByName: (name: string) => void;
  renameTokenById: (id: string, name: string) => void;
  removeTokenById: (id: string) => void;
  incrementToken: (id: string) => void;
  decrementToken: (id: string) => void;
  resetTokenCounts: () => void;
}

const CountersContext = createContext<CountersContextValue | null>(null);

export function CountersProvider({ children }: { children: ReactNode }) {
  const [history, setHistory] = useState<EnergyHistory>(() => ({
    present: initialEnergyState(false),
    past: [],
  }));
  const [settings, setSettings] = useState<AppSettings>(defaultAppSettings);
  const [tokens, setTokens] = useState<Token[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    let cancelled = false;
    void loadPersistedState().then((loaded) => {
      if (cancelled) {
        return;
      }
      setSettings(loaded.settings);
      setHistory({ present: loaded.energy, past: [] });
      setTokens(loaded.tokens);
      setHydrated(true);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!hydrated) {
      return;
    }
    const snapshot: PersistedState = {
      version: SCHEMA_VERSION,
      energy: history.present,
      tokens,
      settings,
    };
    void savePersistedState(snapshot);
  }, [hydrated, history.present, tokens, settings]);

  const updateSettings = (next: AppSettings) => {
    setSettings(next);
    setHistory((prev) => ({
      ...prev,
      present: {
        ...prev.present,
        energy: clampEnergy(prev.present.energy, next.maxEnergy),
      },
    }));
  };

  const value = useMemo<CountersContextValue>(
    () => ({
      energy: history.present,
      settings,
      updateSettings,
      canUndo: history.past.length > 0,
      energyDispatch: (action) => {
        setHistory((prev) => historyReducer(prev, action, settings.maxEnergy));
      },
      resetEnergy: () => {
        setHistory((prev) =>
          historyReducer(prev, { type: 'reset-energy' }, settings.maxEnergy),
        );
      },
      undo: () => {
        setHistory((prev) => historyReducer(prev, { type: 'undo' }, settings.maxEnergy));
      },
      tokens,
      addTokenByName: (name) => setTokens((prev) => addToken(prev, name)),
      renameTokenById: (id, name) => setTokens((prev) => renameToken(prev, id, name)),
      removeTokenById: (id) => setTokens((prev) => removeToken(prev, id)),
      incrementToken: (id) => setTokens((prev) => changeTokenCount(prev, id, 1)),
      decrementToken: (id) => setTokens((prev) => changeTokenCount(prev, id, -1)),
      resetTokenCounts: () => setTokens((prev) => resetTokenCounts(prev)),
    }),
    [history, settings, tokens],
  );

  return <CountersContext.Provider value={value}>{children}</CountersContext.Provider>;
}

export function useCounters(): CountersContextValue {
  const ctx = useContext(CountersContext);
  if (ctx === null) {
    throw new Error('useCounters 必須喺 <CountersProvider> 入面使用');
  }
  return ctx;
}
