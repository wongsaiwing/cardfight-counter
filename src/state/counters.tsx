import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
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
  resetTokenCounts as resetAllTokenCounts,
  type Token,
} from '../domain/tokens';
import {
  SCHEMA_VERSION,
  flushPersistedSave,
  loadPersistedState,
  schedulePersistedSave,
  type PersistedState,
} from './storage';

interface CountersActions {
  updateSettings: (next: AppSettings) => void;
  energyDispatch: (action: EnergyAction) => void;
  resetEnergy: () => void;
  addTokenByName: (name: string) => void;
  renameTokenById: (id: string, name: string) => void;
  removeTokenById: (id: string) => void;
  incrementToken: (id: string) => void;
  decrementToken: (id: string) => void;
  resetTokenCounts: () => void;
}

const SettingsContext = createContext<AppSettings | null>(null);
const EnergyContext = createContext<EnergyState | null>(null);
const TokensContext = createContext<Token[] | null>(null);
const ActionsContext = createContext<CountersActions | null>(null);

/** 計數頁設定（只喺 settings 變時先 re-render）。 */
export function useSettings(): AppSettings {
  const ctx = useContext(SettingsContext);
  if (ctx === null) {
    throw new Error('useSettings 必須喺 <CountersProvider> 入面使用');
  }
  return ctx;
}

/** 能量狀態 */
export function useEnergy(): EnergyState {
  const ctx = useContext(EnergyContext);
  if (ctx === null) {
    throw new Error('useEnergy 必須喺 <CountersProvider> 入面使用');
  }
  return ctx;
}

/** Token 列表 */
export function useTokens(): Token[] {
  const ctx = useContext(TokensContext);
  if (ctx === null) {
    throw new Error('useTokens 必須喺 <CountersProvider> 入面使用');
  }
  return ctx;
}

/** 穩定嘅操作（唔隨數字變化而改 reference）。 */
export function useCountersActions(): CountersActions {
  const ctx = useContext(ActionsContext);
  if (ctx === null) {
    throw new Error('useCountersActions 必須喺 <CountersProvider> 入面使用');
  }
  return ctx;
}

/** 舊 API：一次訂閱全部（測試／簡短畫面用）。 */
export interface CountersContextValue extends CountersActions {
  energy: EnergyState;
  settings: AppSettings;
  tokens: Token[];
}

export function useCounters(): CountersContextValue {
  return {
    energy: useEnergy(),
    settings: useSettings(),
    tokens: useTokens(),
    ...useCountersActions(),
  };
}

export function CountersProvider({ children }: { children: ReactNode }) {
  const [energy, setEnergy] = useState<EnergyState>(() => initialEnergyState(false));
  const [settings, setSettings] = useState<AppSettings>(defaultAppSettings);
  const [tokens, setTokens] = useState<Token[]>([]);
  const [hydrated, setHydrated] = useState(false);

  const maxEnergyRef = useRef(settings.maxEnergy);

  useEffect(() => {
    maxEnergyRef.current = settings.maxEnergy;
  }, [settings.maxEnergy]);

  useEffect(() => {
    let cancelled = false;
    void loadPersistedState().then((loaded) => {
      if (cancelled) {
        return;
      }
      setSettings(loaded.settings);
      setEnergy(loaded.energy);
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
      energy,
      tokens,
      settings,
    };
    schedulePersistedSave(snapshot);
  }, [hydrated, energy, tokens, settings]);

  useEffect(() => {
    return () => {
      void flushPersistedSave();
    };
  }, []);

  const updateSettings = useCallback((next: AppSettings) => {
    setSettings(next);
    setEnergy((prev) => ({
      ...prev,
      energy: clampEnergy(prev.energy, next.maxEnergy),
    }));
  }, []);

  const energyDispatch = useCallback((action: EnergyAction) => {
    setEnergy((prev) => {
      const next = energyReducer(prev, action, maxEnergyRef.current);
      return next === prev ? prev : next;
    });
  }, []);

  const resetEnergy = useCallback(() => {
    energyDispatch({ type: 'reset-energy' });
  }, [energyDispatch]);

  const addTokenByName = useCallback((name: string) => {
    setTokens((prev) => addToken(prev, name));
  }, []);

  const renameTokenById = useCallback((id: string, name: string) => {
    setTokens((prev) => renameToken(prev, id, name));
  }, []);

  const removeTokenById = useCallback((id: string) => {
    setTokens((prev) => removeToken(prev, id));
  }, []);

  const incrementToken = useCallback((id: string) => {
    setTokens((prev) => changeTokenCount(prev, id, 1));
  }, []);

  const decrementToken = useCallback((id: string) => {
    setTokens((prev) => changeTokenCount(prev, id, -1));
  }, []);

  const resetTokenCounts = useCallback(() => {
    setTokens((prev) => resetAllTokenCounts(prev));
  }, []);

  const actions = useMemo<CountersActions>(
    () => ({
      updateSettings,
      energyDispatch,
      resetEnergy,
      addTokenByName,
      renameTokenById,
      removeTokenById,
      incrementToken,
      decrementToken,
      resetTokenCounts,
    }),
    [
      updateSettings,
      energyDispatch,
      resetEnergy,
      addTokenByName,
      renameTokenById,
      removeTokenById,
      incrementToken,
      decrementToken,
      resetTokenCounts,
    ],
  );

  return (
    <ActionsContext.Provider value={actions}>
      <SettingsContext.Provider value={settings}>
        <EnergyContext.Provider value={energy}>
          <TokensContext.Provider value={tokens}>{children}</TokensContext.Provider>
        </EnergyContext.Provider>
      </SettingsContext.Provider>
    </ActionsContext.Provider>
  );
}
