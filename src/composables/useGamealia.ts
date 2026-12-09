import { onUnmounted, ref, type Ref } from 'vue';

export type SupportedLocale = 'es' | 'pt' | 'en' | 'de';

export interface GamealiaCallbacks {
  onMute?: () => void;
  onUnmute?: () => void;
  onPause?: () => void;
  onResume?: () => void;
}

export interface UseGamealiaReturn {
  locale: Ref<SupportedLocale>;
  isReady: Ref<boolean>;
  init: () => Promise<void>;
  loadingStop: () => void;
  gameplayStart: () => void;
  gameplayStop: () => void;
}

export interface GamealiaInitResult {
  locale?: string;
  [key: string]: unknown;
}

type LocaleChangePayload = string | { locale?: string; lang?: string };

interface GamealiaSdkInstance {
  init?: () => Promise<GamealiaInitResult | void> | GamealiaInitResult | void;
  game?: {
    loadingStop?: () => void;
  };
  loading?: {
    stop?: () => void;
  };
  gameplay?: {
    start?: () => void;
    stop?: () => void;
  };
  getLocale?: () => string | undefined;
  on?: (event: string, handler: (...args: unknown[]) => void) => void;
  off?: (event: string, handler: (...args: unknown[]) => void) => void;
}

declare global {
  interface Window {
    Gamealia?: GamealiaSdkInstance;
    GamealiaSDK?: GamealiaSdkInstance;
    gamealia?: GamealiaSdkInstance;
  }
}

export function normalizeLocale(raw?: string | null): SupportedLocale {
  if (!raw) return 'es';
  const base = raw.toLowerCase().split(/[-_]/)[0] ?? 'es';
  if (base === 'pt' || base === 'en' || base === 'de' || base === 'es') {
    return base;
  }
  return 'es';
}

function getSdk(): GamealiaSdkInstance | undefined {
  if (typeof window === 'undefined') return undefined;
  return window.Gamealia ?? window.GamealiaSDK ?? window.gamealia;
}

export function useGamealia(callbacks: GamealiaCallbacks = {}): UseGamealiaReturn {
  const locale = ref<SupportedLocale>('es');
  const isReady = ref(false);

  let sdkRef: GamealiaSdkInstance | undefined;
  let muteHandler: (() => void) | null = null;
  let unmuteHandler: (() => void) | null = null;
  let pauseHandler: (() => void) | null = null;
  let resumeHandler: (() => void) | null = null;
  let localeChangeHandler: ((payload: unknown) => void) | null = null;
  let messageListener: ((event: MessageEvent) => void) | null = null;

  function applyLocale(rawLocale?: string | null): void {
    if (rawLocale) {
      locale.value = normalizeLocale(rawLocale);
    }
  }

  function bindEvents(sdk: GamealiaSdkInstance): void {
    muteHandler = () => callbacks.onMute?.();
    unmuteHandler = () => callbacks.onUnmute?.();
    pauseHandler = () => callbacks.onPause?.();
    resumeHandler = () => callbacks.onResume?.();
    localeChangeHandler = (payload: unknown) => {
      if (typeof payload === 'string') {
        applyLocale(payload);
        return;
      }
      if (payload && typeof payload === 'object') {
        const data = payload as Exclude<LocaleChangePayload, string>;
        applyLocale(data.locale ?? data.lang);
      }
    };

    sdk.on?.('mute', muteHandler);
    sdk.on?.('unmute', unmuteHandler);
    sdk.on?.('pause', pauseHandler);
    sdk.on?.('resume', resumeHandler);
    sdk.on?.('localeChange', localeChangeHandler);

    if (typeof window !== 'undefined') {
      messageListener = (event: MessageEvent) => {
        const data = event.data;
        if (!data || typeof data !== 'object') return;

        const payload = data as Record<string, unknown>;
        if (typeof payload.locale === 'string') {
          applyLocale(payload.locale);
        } else if (typeof payload.lang === 'string') {
          applyLocale(payload.lang);
        }

        if (payload.type === 'mute' || payload.action === 'mute') {
          callbacks.onMute?.();
        } else if (payload.type === 'unmute' || payload.action === 'unmute') {
          callbacks.onUnmute?.();
        } else if (payload.type === 'pause' || payload.action === 'pause') {
          callbacks.onPause?.();
        } else if (payload.type === 'resume' || payload.action === 'resume') {
          callbacks.onResume?.();
        }
      };

      window.addEventListener('message', messageListener);
    }
  }

  function unbindEvents(): void {
    if (sdkRef) {
      if (muteHandler) sdkRef.off?.('mute', muteHandler);
      if (unmuteHandler) sdkRef.off?.('unmute', unmuteHandler);
      if (pauseHandler) sdkRef.off?.('pause', pauseHandler);
      if (resumeHandler) sdkRef.off?.('resume', resumeHandler);
      if (localeChangeHandler) sdkRef.off?.('localeChange', localeChangeHandler);
    }

    if (typeof window !== 'undefined' && messageListener) {
      window.removeEventListener('message', messageListener);
    }

    muteHandler = null;
    unmuteHandler = null;
    pauseHandler = null;
    resumeHandler = null;
    localeChangeHandler = null;
    messageListener = null;
  }

  async function init(): Promise<void> {
    sdkRef = getSdk();

    if (sdkRef) {
      bindEvents(sdkRef);
      try {
        const result = await sdkRef.init?.();
        const resolvedLocale =
          (result && typeof result === 'object' ? result.locale : undefined) ??
          sdkRef.getLocale?.();
        applyLocale(resolvedLocale);
      } catch {
        // Falha silenciosa caso o SDK não responda em ambiente local
      }
    } else if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const queryLang = params.get('lang') ?? params.get('locale');
      if (queryLang) {
        applyLocale(queryLang);
      } else if (navigator.language) {
        applyLocale(navigator.language);
      }

      messageListener = (event: MessageEvent) => {
        const data = event.data;
        if (!data || typeof data !== 'object') return;
        const payload = data as Record<string, unknown>;
        if (typeof payload.locale === 'string') {
          applyLocale(payload.locale);
        } else if (typeof payload.lang === 'string') {
          applyLocale(payload.lang);
        }
        if (payload.type === 'mute' || payload.action === 'mute') callbacks.onMute?.();
        if (payload.type === 'unmute' || payload.action === 'unmute') callbacks.onUnmute?.();
      };
      window.addEventListener('message', messageListener);
    }

    isReady.value = true;
  }

  function loadingStop(): void {
    try {
      sdkRef?.game?.loadingStop?.();
      sdkRef?.loading?.stop?.();
    } catch {
      // Ignora erro se não houver método ativo
    }
  }

  function gameplayStart(): void {
    try {
      sdkRef?.gameplay?.start?.();
    } catch {
      // Ignora erro se não houver método ativo
    }
  }

  function gameplayStop(): void {
    try {
      sdkRef?.gameplay?.stop?.();
    } catch {
      // Ignora erro se não houver método ativo
    }
  }

  onUnmounted(() => {
    unbindEvents();
  });

  return {
    locale,
    isReady,
    init,
    loadingStop,
    gameplayStart,
    gameplayStop,
  };
}
