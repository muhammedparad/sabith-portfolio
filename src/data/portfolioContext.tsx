import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import { supabase } from '../lib/supabase';
import type { PortfolioConfig } from './portfolio';
import { portfolioConfig as defaultConfig } from './portfolio';

const STORAGE_KEY = 'sabith-portfolio-config-v1';

export type SyncState = 'idle' | 'syncing' | 'synced' | 'local-only';

interface PortfolioContextValue {
  config: PortfolioConfig;
  syncState: SyncState;
  syncNote: string;
  updateConfig: (
    updater: PortfolioConfig | ((prev: PortfolioConfig) => PortfolioConfig)
  ) => void;
  resetConfig: () => void;
  exportConfigJson: () => string;
  importConfigJson: (raw: string) => { ok: boolean; error?: string };
}

function isStaleBundledPath(url?: string): boolean {
  if (!url) return true;
  return url.startsWith('/src/assets/') || url.startsWith('/assets/');
}

function sanitizeProfile(
  incoming?: Partial<PortfolioConfig['profile']>
): PortfolioConfig['profile'] {
  const merged = { ...defaultConfig.profile, ...incoming };
  if (isStaleBundledPath(merged.portraitUrl)) {
    merged.portraitUrl = defaultConfig.profile.portraitUrl;
  }
  if (isStaleBundledPath(merged.avatarPose1Url)) {
    merged.avatarPose1Url = defaultConfig.profile.avatarPose1Url;
  }
  if (isStaleBundledPath(merged.avatarPose2Url)) {
    merged.avatarPose2Url = defaultConfig.profile.avatarPose2Url;
  }
  return merged;
}

function sanitizeStickers(
  incoming?: PortfolioConfig['stickers']
): PortfolioConfig['stickers'] {
  if (!Array.isArray(incoming)) return defaultConfig.stickers;
  return incoming.map((s, idx) => {
    if (!isStaleBundledPath(s.src)) return s;
    const fallback =
      defaultConfig.stickers.find((d) => d.id === s.id) ??
      defaultConfig.stickers[idx];
    return fallback ? { ...s, src: fallback.src } : s;
  });
}

function sanitizeCategories(
  incoming?: PortfolioConfig['categories']
): PortfolioConfig['categories'] {
  if (!Array.isArray(incoming)) return defaultConfig.categories;
  return incoming.map((cat) => {
    const defaultCat = defaultConfig.categories.find((d) => d.id === cat.id);
    const works = Array.isArray(cat.works)
      ? cat.works.map((w) => {
          const defaultWork = defaultCat?.works.find((dw) => dw.id === w.id);
          return {
            ...w,
            type: w.type ?? defaultWork?.type,
          };
        })
      : (defaultCat?.works ?? []);
    return { ...cat, works };
  });
}

function mergeWithDefaults(
  parsed: Partial<PortfolioConfig> | null | undefined
): PortfolioConfig {
  if (!parsed || typeof parsed !== 'object') return defaultConfig;
  return {
    brand: { ...defaultConfig.brand, ...parsed.brand },
    admin: { ...defaultConfig.admin, ...parsed.admin },
    profile: sanitizeProfile(parsed.profile),
    stickers: sanitizeStickers(parsed.stickers),
    skills: Array.isArray(parsed.skills) ? parsed.skills : defaultConfig.skills,
    experiences: Array.isArray(parsed.experiences)
      ? parsed.experiences
      : defaultConfig.experiences,
    categories: sanitizeCategories(parsed.categories),
    contact: {
      ...defaultConfig.contact,
      ...parsed.contact,
      socialLinks: Array.isArray(parsed.contact?.socialLinks)
        ? parsed.contact.socialLinks
        : defaultConfig.contact.socialLinks,
    },
    ui: { ...defaultConfig.ui, ...parsed.ui },
  };
}

function loadStoredConfig(): PortfolioConfig {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultConfig;
    return mergeWithDefaults(JSON.parse(raw) as Partial<PortfolioConfig>);
  } catch {
    return defaultConfig;
  }
}

const PortfolioContext = createContext<PortfolioContextValue | null>(null);

export function PortfolioProvider({ children }: { children: ReactNode }) {
  const [config, setConfig] = useState<PortfolioConfig>(loadStoredConfig);
  const [syncState, setSyncState] = useState<SyncState>('idle');
  const [syncNote, setSyncNote] = useState<string>('');

  const persistLocal = useCallback((next: PortfolioConfig) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore storage quota errors
    }
  }, []);

  const persistRemote = useCallback(async (next: PortfolioConfig) => {
    setSyncState('syncing');
    const { error } = await supabase.from('portfolio_config').upsert(
      {
        id: 'main',
        data: next,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'id' }
    );

    if (error) {
      setSyncState('local-only');
      setSyncNote(error.message);
    } else {
      setSyncState('synced');
      setSyncNote('Synced to Supabase');
    }
  }, []);

  // Load initial remote config from Supabase on mount
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const { data, error } = await supabase
        .from('portfolio_config')
        .select('data')
        .eq('id', 'main')
        .maybeSingle();

      if (cancelled) return;

      if (error) {
        setSyncState('local-only');
        setSyncNote(error.message);
        return;
      }

      if (data?.data) {
        const merged = mergeWithDefaults(data.data as Partial<PortfolioConfig>);
        setConfig(merged);
        persistLocal(merged);
        setSyncState('synced');
        setSyncNote('Synced with Supabase');
      } else {
        setSyncState('synced');
        setSyncNote('Connected to Supabase');
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [persistLocal]);

  const updateConfig = useCallback(
    (
      updater: PortfolioConfig | ((prev: PortfolioConfig) => PortfolioConfig)
    ) => {
      setConfig((prev) => {
        const next = typeof updater === 'function' ? updater(prev) : updater;
        persistLocal(next);
        void persistRemote(next);
        return next;
      });
    },
    [persistLocal, persistRemote]
  );

  const resetConfig = useCallback(() => {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
    setConfig(defaultConfig);
    void persistRemote(defaultConfig);
  }, [persistRemote]);

  const exportConfigJson = useCallback(() => {
    return JSON.stringify(config, null, 2);
  }, [config]);

  const importConfigJson = useCallback(
    (raw: string): { ok: boolean; error?: string } => {
      try {
        const parsed = JSON.parse(raw) as Partial<PortfolioConfig>;
        if (!parsed || typeof parsed !== 'object' || !parsed.brand) {
          return { ok: false, error: 'Invalid portfolio JSON structure.' };
        }
        const merged = mergeWithDefaults(parsed);
        persistLocal(merged);
        setConfig(merged);
        void persistRemote(merged);
        return { ok: true };
      } catch (err) {
        return {
          ok: false,
          error: err instanceof Error ? err.message : 'Failed to parse JSON.',
        };
      }
    },
    [persistLocal, persistRemote]
  );

  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) {
        setConfig(loadStoredConfig());
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  return (
    <PortfolioContext.Provider
      value={{
        config,
        syncState,
        syncNote,
        updateConfig,
        resetConfig,
        exportConfigJson,
        importConfigJson,
      }}
    >
      {children}
    </PortfolioContext.Provider>
  );
}

export function usePortfolio(): PortfolioContextValue {
  const ctx = useContext(PortfolioContext);
  if (!ctx) {
    throw new Error('usePortfolio must be used within a PortfolioProvider');
  }
  return ctx;
}
