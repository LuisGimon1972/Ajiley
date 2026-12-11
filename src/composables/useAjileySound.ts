import { onUnmounted, watch, type Ref } from 'vue';

export interface UseAjileySoundOptions {
  isMuted: Ref<boolean>;
  isPaused?: Ref<boolean>;
}

export function useAjileySound({ isMuted, isPaused }: UseAjileySoundOptions) {
  let audioCtx: AudioContext | null = null;
  let isDisposed = false;

  function isAudioBlocked(): boolean {
    if (isDisposed || typeof window === 'undefined') return true;
    if (isMuted.value) return true;
    if (isPaused?.value) return true;
    return false;
  }

  async function syncAudioContextState(): Promise<void> {
    if (!audioCtx || audioCtx.state === 'closed' || isDisposed) return;

    try {
      if (isMuted.value || isPaused?.value) {
        if (audioCtx.state === 'running') {
          await audioCtx.suspend();
        }
      } else if (audioCtx.state === 'suspended') {
        await audioCtx.resume();
      }
    } catch {
      // Ignora bloqueio antes de gesto do usuário ou transição de estado
    }
  }

  watch(
    [isMuted, ...(isPaused ? [isPaused] : [])],
    () => {
      void syncAudioContextState();
    },
    { immediate: true },
  );

  function getOrCreateContext(): AudioContext | null {
    if (isAudioBlocked()) return null;

    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;

    if (!AudioContextClass) return null;

    if (!audioCtx || audioCtx.state === 'closed') {
      audioCtx = new AudioContextClass();
    }

    if (audioCtx.state === 'suspended') {
      void audioCtx.resume().catch(() => {
        // Ignora bloqueio antes de gesto do usuário
      });
    }

    return audioCtx;
  }

  function playTone(
    freqStart: number,
    freqEnd: number,
    durationSec: number,
    type: OscillatorType = 'triangle',
    gainPeak = 0.12,
    delaySec = 0,
  ): void {
    const ctx = getOrCreateContext();
    if (!ctx) return;

    const safeStart = Math.max(20, freqStart);
    const safeEnd = Math.max(20, freqEnd);
    const safeDuration = Math.max(0.01, durationSec);
    const safeDelay = Math.max(0, delaySec);

    const now = ctx.currentTime + safeDelay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(safeStart, now);
    if (safeEnd !== safeStart) {
      osc.frequency.exponentialRampToValueAtTime(safeEnd, now + safeDuration);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(
      Math.max(0.0002, gainPeak),
      now + Math.min(0.015, safeDuration * 0.3),
    );
    gain.gain.exponentialRampToValueAtTime(0.0001, now + safeDuration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.onended = () => {
      try {
        osc.disconnect();
        gain.disconnect();
      } catch {
        // Ignora se já desconectado
      }
    };

    osc.start(now);
    osc.stop(now + safeDuration + 0.02);
  }

  function playCardSelect(): void {
    playTone(520, 680, 0.07, 'sine', 0.1);
  }

  function playDeal(): void {
    playTone(320, 190, 0.08, 'triangle', 0.11, 0);
    playTone(360, 210, 0.08, 'triangle', 0.1, 0.07);
  }

  function playBet(doubleBet = false): void {
    playTone(660, 880, 0.09, 'sine', 0.12, 0);
    playTone(880, 1180, 0.11, 'sine', 0.12, 0.07);
    if (doubleBet) {
      playTone(1040, 1480, 0.14, 'triangle', 0.13, 0.14);
    }
  }

  function playFold(): void {
    playTone(340, 160, 0.18, 'sawtooth', 0.07, 0);
  }

  function playDiscard(): void {
    playTone(440, 260, 0.09, 'triangle', 0.1, 0);
    playTone(500, 720, 0.1, 'sine', 0.1, 0.08);
  }

  function playWinHand(): void {
    playTone(523.25, 523.25, 0.12, 'triangle', 0.13, 0);
    playTone(659.25, 659.25, 0.12, 'triangle', 0.13, 0.11);
    playTone(783.99, 1046.5, 0.24, 'triangle', 0.15, 0.22);
  }

  function playLoseHand(): void {
    playTone(330, 260, 0.15, 'sine', 0.1, 0);
    playTone(240, 150, 0.22, 'sine', 0.1, 0.14);
  }

  function playAjiley51(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((n, idx) => {
      playTone(n, n * 1.02, 0.16, 'triangle', 0.15, idx * 0.09);
    });
  }

  function playMatchWin(): void {
    const notes = [587.33, 783.99, 987.77, 1174.66];
    notes.forEach((n, idx) => {
      playTone(n, n, 0.2, 'triangle', 0.16, idx * 0.11);
    });
  }

  onUnmounted(() => {
    isDisposed = true;
    if (audioCtx && audioCtx.state !== 'closed') {
      void audioCtx.close().catch(() => {
        // Ignora erro ao fechar contexto
      });
    }
    audioCtx = null;
  });

  return {
    playCardSelect,
    playDeal,
    playBet,
    playFold,
    playDiscard,
    playWinHand,
    playLoseHand,
    playAjiley51,
    playMatchWin,
  };
}
