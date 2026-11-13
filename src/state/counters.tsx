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
  type TokenPreset,
  createTokenPreset,
  defaultTokenPresetState,
  deleteTokenPreset,
  getActiveTokens,
  renameTokenPreset,
  switchTokenPreset,
  updateActivePresetTokens,
} from '../domain/token-presets';
import {
  addToken,
  changeTokenCount,
  removeToken,
  renameToken,
  resetTokenCounts as resetAllTokenCounts,
  setTokenImage,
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
  setTokenImageById: (id: string, imageDataUrl: string | null) => void;
  incrementToken: (id: string) => void;
  decrementToken: (id: string) => void;
  resetTokenCounts: () => void;
  createTokenPresetByName: (name: string) => void;
  renameTokenPresetById: (id: string, name: string) => void;
  deleteTokenPresetById: (id: string) => void;
  switchTokenPresetById: (id: string) => void;
}

export interface TokenPresetView {
  tokenPresets: TokenPreset[];
  activeTokenPresetId: string;
}

const SettingsContext = createContext<AppSettings | null>(null);
const EnergyContext = createContext<EnergyState | null>(null);
const TokensContext = createContext<Token[] | null>(null);
const TokenPresetsContext = createContext<TokenPresetView | null>(null);
const ActionsContext = createContext<CountersActions | null>(null);
const HydratedContext = createContext(false);

export function useCountersHydrated(): boolean {
  return useContext(HydratedContext);
}

export function useSettings(): AppSettings {
  const ctx = useContext(SettingsContext);
  if (ctx === null) {
    throw new Error('useSettings 必須喺 <CountersProvider> 入面使用');
  }
  return ctx;
}

export function useEnergy(): EnergyState {
  const ctx = useContext(EnergyContext);
  if (ctx === null) {
    throw new Error('useEnergy 必須喺 <CountersProvider> 入面使用');
  }
  return ctx;
}

export function useTokens(): Token[] {
  const ctx = useContext(TokensContext);
  if (ctx === null) {
    throw new Error('useTokens 必須喺 <CountersProvider> 入面使用');
  }
  return ctx;
}

export function useTokenPresets(): TokenPresetView {
  const ctx = useContext(TokenPresetsContext);
  if (ctx === null) {
    throw new Error('useTokenPresets 必須喺 <CountersProvider> 入面使用');
  }
  return ctx;
}

export function useCountersActions(): CountersActions {
  const ctx = useContext(ActionsContext);
  if (ctx === null) {
    throw new Error('useCountersActions 必須喺 <CountersProvider> 入面使用');
  }
  return ctx;
}

export interface CountersContextValue extends CountersActions {
  energy: EnergyState;
  settings: AppSettings;
  tokens: Token[];
  tokenPresets: TokenPreset[];
  activeTokenPresetId: string;
}

export function useCounters(): CountersContextValue {
  const presets = useTokenPresets();
  return {
    energy: useEnergy(),
    settings: useSettings(),
    tokens: useTokens(),
    tokenPresets: presets.tokenPresets,
    activeTokenPresetId: presets.activeTokenPresetId,
    ...useCountersActions(),
  };
}

export function CountersProvider({ children }: { children: ReactNode }) {
  const initialPresets = defaultTokenPresetState();
  const [energy, setEnergy] = useState<EnergyState>(() => initialEnergyState(false));
  const [settings, setSettings] = useState<AppSettings>(defaultAppSettings);
  const [tokenPresets, setTokenPresets] = useState<TokenPreset[]>(initialPresets.tokenPresets);
  const [activeTokenPresetId, setActiveTokenPresetId] = useState(initialPresets.activeTokenPresetId);
  const [hydrated, setHydrated] = useState(false);

  const maxEnergyRef = useRef(settings.maxEnergy);
  const activePresetRef = useRef(activeTokenPresetId);

  useEffect(() => {
    maxEnergyRef.current = settings.maxEnergy;
  }, [settings.maxEnergy]);

  useEffect(() => {
    activePresetRef.current = activeTokenPresetId;
  }, [activeTokenPresetId]);

  useEffect(() => {
    let cancelled = false;
    void loadPersistedState().then((loaded) => {
      if (cancelled) {
        return;
      }
      setSettings(loaded.settings);
      setEnergy(loaded.energy);
      setTokenPresets(loaded.tokenPresets);
      setActiveTokenPresetId(loaded.activeTokenPresetId);
      setHydrated(true);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const tokens = useMemo(
    () => getActiveTokens(tokenPresets, activeTokenPresetId),
    [tokenPresets, activeTokenPresetId],
  );

  useEffect(() => {
    if (!hydrated) {
      return;
    }
    const snapshot: PersistedState = {
      version: SCHEMA_VERSION,
      energy,
      settings,
      tokenPresets,
      activeTokenPresetId,
    };
    schedulePersistedSave(snapshot);
  }, [hydrated, energy, settings, tokenPresets, activeTokenPresetId]);

  useEffect(() => {
    return () => {
      void flushPersistedSave();
    };
  }, []);

  const mutateActiveTokens = useCallback((updater: (prev: Token[]) => Token[]) => {
    setTokenPresets((prev) =>
      updateActivePresetTokens(prev, activePresetRef.current, updater),
    );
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

  const addTokenByName = useCallback(
    (name: string) => {
      mutateActiveTokens((prev) => addToken(prev, name));
    },
    [mutateActiveTokens],
  );

  const renameTokenById = useCallback(
    (id: string, name: string) => {
      mutateActiveTokens((prev) => renameToken(prev, id, name));
    },
    [mutateActiveTokens],
  );

  const removeTokenById = useCallback(
    (id: string) => {
      mutateActiveTokens((prev) => removeToken(prev, id));
    },
    [mutateActiveTokens],
  );

  const setTokenImageById = useCallback(
    (id: string, imageDataUrl: string | null) => {
      mutateActiveTokens((prev) => setTokenImage(prev, id, imageDataUrl));
    },
    [mutateActiveTokens],
  );

  const incrementToken = useCallback(
    (id: string) => {
      mutateActiveTokens((prev) => changeTokenCount(prev, id, 1));
    },
    [mutateActiveTokens],
  );

  const decrementToken = useCallback(
    (id: string) => {
      mutateActiveTokens((prev) => changeTokenCount(prev, id, -1));
    },
    [mutateActiveTokens],
  );

  const resetTokenCounts = useCallback(() => {
    mutateActiveTokens((prev) => resetAllTokenCounts(prev));
  }, [mutateActiveTokens]);

  const createTokenPresetByName = useCallback((name: string) => {
    setTokenPresets((prev) => {
      const created = createTokenPreset(prev, name);
      if (created === null) {
        return prev;
      }
      setActiveTokenPresetId(created.activeTokenPresetId);
      return created.tokenPresets;
    });
  }, []);

  const renameTokenPresetById = useCallback((id: string, name: string) => {
    setTokenPresets((prev) => renameTokenPreset(prev, id, name));
  }, []);

  const deleteTokenPresetById = useCallback((id: string) => {
    setTokenPresets((prev) => {
      const result = deleteTokenPreset(prev, activePresetRef.current, id);
      if (result === null) {
        return prev;
      }
      setActiveTokenPresetId(result.activeTokenPresetId);
      return result.tokenPresets;
    });
  }, []);

  const switchTokenPresetById = useCallback(
    (id: string) => {
      setActiveTokenPresetId((prevActive) => switchTokenPreset(tokenPresets, prevActive, id));
    },
    [tokenPresets],
  );

  const actions = useMemo<CountersActions>(
    () => ({
      updateSettings,
      energyDispatch,
      resetEnergy,
      addTokenByName,
      renameTokenById,
      removeTokenById,
      setTokenImageById,
      incrementToken,
      decrementToken,
      resetTokenCounts,
      createTokenPresetByName,
      renameTokenPresetById,
      deleteTokenPresetById,
      switchTokenPresetById,
    }),
    [
      updateSettings,
      energyDispatch,
      resetEnergy,
      addTokenByName,
      renameTokenById,
      removeTokenById,
      setTokenImageById,
      incrementToken,
      decrementToken,
      resetTokenCounts,
      createTokenPresetByName,
      renameTokenPresetById,
      deleteTokenPresetById,
      switchTokenPresetById,
    ],
  );

  const presetView = useMemo<TokenPresetView>(
    () => ({ tokenPresets, activeTokenPresetId }),
    [tokenPresets, activeTokenPresetId],
  );

  return (
    <HydratedContext.Provider value={hydrated}>
      <ActionsContext.Provider value={actions}>
        <SettingsContext.Provider value={settings}>
          <EnergyContext.Provider value={energy}>
            <TokenPresetsContext.Provider value={presetView}>
              <TokensContext.Provider value={tokens}>{children}</TokensContext.Provider>
            </TokenPresetsContext.Provider>
          </EnergyContext.Provider>
        </SettingsContext.Provider>
      </ActionsContext.Provider>
    </HydratedContext.Provider>
  );
}
