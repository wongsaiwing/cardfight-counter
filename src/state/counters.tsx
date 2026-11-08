import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useState,
  type ReactNode,
} from 'react';

import {
  type EnergyAction,
  type EnergyState,
  energyReducer,
  initialEnergyState,
} from '../domain/energy';
import {
  addToken,
  changeTokenCount,
  removeToken,
  renameToken,
  resetTokens,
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

function historyReducer(state: EnergyHistory, action: EnergyHistoryAction): EnergyHistory {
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
      const next = energyReducer(state.present, action);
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
  canUndo: boolean;
  energyDispatch: (action: EnergyAction) => void;
  undo: () => void;
  tokens: Token[];
  addTokenByName: (name: string) => void;
  renameTokenById: (id: string, name: string) => void;
  removeTokenById: (id: string) => void;
  incrementToken: (id: string) => void;
  decrementToken: (id: string) => void;
  resetAllTokens: () => void;
}

const CountersContext = createContext<CountersContextValue | null>(null);

export function CountersProvider({ children }: { children: ReactNode }) {
  const [history, dispatch] = useReducer(historyReducer, undefined, () => ({
    present: initialEnergyState(false),
    past: [],
  }));
  const [tokens, setTokens] = useState<Token[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    let cancelled = false;
    void loadPersistedState().then((loaded) => {
      if (cancelled) {
        return;
      }
      dispatch({ type: 'replace', state: loaded.energy });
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
    };
    void savePersistedState(snapshot);
  }, [hydrated, history.present, tokens]);

  const value = useMemo<CountersContextValue>(
    () => ({
      energy: history.present,
      canUndo: history.past.length > 0,
      energyDispatch: (action) => dispatch(action),
      undo: () => dispatch({ type: 'undo' }),
      tokens,
      addTokenByName: (name) => setTokens((prev) => addToken(prev, name)),
      renameTokenById: (id, name) => setTokens((prev) => renameToken(prev, id, name)),
      removeTokenById: (id) => setTokens((prev) => removeToken(prev, id)),
      incrementToken: (id) => setTokens((prev) => changeTokenCount(prev, id, 1)),
      decrementToken: (id) => setTokens((prev) => changeTokenCount(prev, id, -1)),
      resetAllTokens: () => setTokens(resetTokens()),
    }),
    [history, tokens],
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
