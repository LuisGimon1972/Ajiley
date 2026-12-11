import { onUnmounted, ref, type Ref } from 'vue';

export type SupportedLocale = 'es' | 'pt' | 'en' | 'de';

export interface GamealiaCallbacks {
  onMute?: () => void;
  onUnmute?: () => void;
  onPause?: () => void;
  onResume?: () => void;
}

export interface UseGamealiaOptions {
  allowedOrigins?: string[];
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

const SUPPORTED_LOCALES: ReadonlySet<SupportedLocale> = new Set(['es', 'pt', 'en', 'de']);

export function normalizeLocale(raw?: string | null): SupportedLocale {
  if (!raw) return 'es';
  const base = (raw.toLowerCase().split(/[-_]/)[0] ?? 'es') as SupportedLocale;
  return SUPPORTED_LOCALES.has(base) ? base : 'es';
}

function getSdk(): GamealiaSdkInstance | undefined {
  if (typeof window === 'undefined') return undefined;
  return window.Gamealia ?? window.GamealiaSDK ?? window.gamealia;
}

export function useGamealia(
  callbacks: GamealiaCallbacks = {},
  options: UseGamealiaOptions = {},
): UseGamealiaReturn {
  const locale = ref<SupportedLocale>('es');
  const isReady = ref(false);

  const callbacksRef: GamealiaCallbacks = { ...callbacks };
  const allowedOrigins = options.allowedOrigins ? new Set(options.allowedOrigins) : null;

  let sdkRef: GamealiaSdkInstance | undefined;
  let boundSdk: GamealiaSdkInstance | undefined;
  let isGameplayActive = false;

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

  function handleMessagePayload(data: unknown): void {
    if (!data || typeof data !== 'object') return;
    const payload = data as Record<string, unknown>;

    const rawLang =
      typeof payload.locale === 'string'
        ? payload.locale
        : typeof payload.lang === 'string'
          ? payload.lang
          : undefined;
    if (rawLang) {
      applyLocale(rawLang);
    }

    const signal = payload.type ?? payload.action;
    if (signal === 'mute') callbacksRef.onMute?.();
    else if (signal === 'unmute') callbacksRef.onUnmute?.();
    else if (signal === 'pause') callbacksRef.onPause?.();
    else if (signal === 'resume') callbacksRef.onResume?.();
  }

  function bindEvents(sdk?: GamealiaSdkInstance): void {
    unbindEvents();

    if (sdk) {
      boundSdk = sdk;
      muteHandler = () => callbacksRef.onMute?.();
      unmuteHandler = () => callbacksRef.onUnmute?.();
      pauseHandler = () => callbacksRef.onPause?.();
      resumeHandler = () => callbacksRef.onResume?.();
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
    }

    if (typeof window !== 'undefined' && !messageListener) {
      messageListener = (event: MessageEvent) => {
        if (allowedOrigins && !allowedOrigins.has(event.origin)) return;
        handleMessagePayload(event.data);
      };
      window.addEventListener('message', messageListener);
    }
  }

  function unbindEvents(): void {
    if (boundSdk) {
      if (muteHandler) boundSdk.off?.('mute', muteHandler);
      if (unmuteHandler) boundSdk.off?.('unmute', unmuteHandler);
      if (pauseHandler) boundSdk.off?.('pause', pauseHandler);
      if (resumeHandler) boundSdk.off?.('resume', resumeHandler);
      if (localeChangeHandler) boundSdk.off?.('localeChange', localeChangeHandler);
    }

    if (typeof window !== 'undefined' && messageListener) {
      window.removeEventListener('message', messageListener);
    }

    boundSdk = undefined;
    muteHandler = null;
    unmuteHandler = null;
    pauseHandler = null;
    resumeHandler = null;
    localeChangeHandler = null;
    messageListener = null;
  }

  function resolveFallbackLocale(): void {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const queryLang = params.get('lang') ?? params.get('locale');
    if (queryLang) {
      applyLocale(queryLang);
    } else if (navigator.language) {
      applyLocale(navigator.language);
    }
  }

  async function init(): Promise<void> {
    sdkRef = getSdk();
    bindEvents(sdkRef);

    let resolvedLocale: string | undefined;

    if (sdkRef) {
      try {
        const result = await sdkRef.init?.();
        resolvedLocale =
          (result && typeof result === 'object' ? result.locale : undefined) ??
          sdkRef.getLocale?.();
      } catch {
        resolvedLocale = undefined;
      }
    }

    if (resolvedLocale) {
      applyLocale(resolvedLocale);
    } else {
      resolveFallbackLocale();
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
    if (isGameplayActive) return;
    isGameplayActive = true;
    try {
      sdkRef?.gameplay?.start?.();
    } catch {
      // Ignora erro se não houver método ativo
    }
  }

  function gameplayStop(): void {
    if (!isGameplayActive) return;
    isGameplayActive = false;
    try {
      sdkRef?.gameplay?.stop?.();
    } catch {
      // Ignora erro se não houver método ativo
    }
  }

  onUnmounted(() => {
    gameplayStop();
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
