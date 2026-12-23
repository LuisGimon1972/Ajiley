<template>
  <q-page class="ajiley-page column items-center justify-center text-white">
    <div class="game-shell column no-wrap">
      <!-- Título Superior -->
      <div class="top-title-bar row items-center justify-between no-wrap">
        <div class="row items-center no-wrap min-w-0">
          <q-icon name="style" color="amber-4" size="16px" class="q-mr-xs shrink-0" />
          <h1 class="game-main-title ellipsis q-ma-none">{{ t.gameTitle }}</h1>
        </div>
        <span class="hand-badge">
          {{ t.hand }} {{ maoAtual }}/{{ showTiebreakerColumn ? `4 (${t.tiebreaker})` : '3' }}
        </span>
      </div>

      <!-- Barra Superior: Placar e Pozo -->
      <header class="top-hud row items-center justify-between no-wrap">
        <div class="score-panel col">
          <table class="score-table">
            <thead>
              <tr>
                <th>{{ t.gridPlayer }}</th>
                <th>1</th>
                <th>2</th>
                <th>3</th>
                <th v-if="showTiebreakerColumn">4</th>
                <th>{{ t.gridTotal }}</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td class="player-name-cell">
                  <b>{{ t.you }}</b>
                </td>
                <td>{{ historicoHumano[0] || '-' }}</td>
                <td>{{ historicoHumano[1] || '-' }}</td>
                <td>{{ historicoHumano[2] || '-' }}</td>
                <td v-if="showTiebreakerColumn">{{ historicoHumano[3] || '-' }}</td>
                <td class="total-cell">
                  <b>{{ totalHumano }}</b>
                </td>
              </tr>
              <tr>
                <td class="player-name-cell">
                  <b>{{ t.ai }}</b>
                </td>
                <td>{{ historicoIA[0] || '-' }}</td>
                <td>{{ historicoIA[1] || '-' }}</td>
                <td>{{ historicoIA[2] || '-' }}</td>
                <td v-if="showTiebreakerColumn">{{ historicoIA[3] || '-' }}</td>
                <td class="total-cell">
                  <b>{{ totalIA }}</b>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="pot-and-meta column justify-center items-end">
          <div class="pot-pill row items-center no-wrap">
            <q-icon name="monetization_on" color="amber-4" size="14px" class="q-mr-xs" />
            <span class="pot-label">{{ t.pot }}:</span>
            <span class="pot-value q-ml-xs">{{ pote }}</span>
          </div>
          <div class="chips-mini row items-center no-wrap">
            <span class="chip-mini"
              >{{ t.you }}: <b>{{ fichasHumano }}</b></span
            >
            <span class="chip-mini"
              >{{ t.ai }}: <b>{{ fichasIA }}</b></span
            >
          </div>
        </div>
      </header>

      <!-- Ações Principais -->
      <section class="controls-bar">
        <div class="toolbar-grid">
          <q-btn
            color="amber-5"
            text-color="dark"
            icon="play_arrow"
            :label="t.newGame"
            :disable="turnoAguardandoIA || isPausedByGamealia"
            @click="reiniciarPartidaCompleta"
            class="touch-btn toolbar-btn text-weight-bold"
            unelevated
          />
          <q-btn
            color="cyan-8"
            text-color="white"
            icon="menu_book"
            :label="t.rules"
            @click="mostrarRegras = true"
            class="touch-btn toolbar-btn text-weight-bold"
            unelevated
          />
          <q-btn
            :color="isMuted ? 'grey-8' : 'teal-7'"
            text-color="white"
            :icon="isMuted ? 'volume_off' : 'volume_up'"
            :label="isMuted ? t.unmute : t.mute"
            @click="toggleMuteManual"
            class="touch-btn toolbar-btn text-weight-bold"
            unelevated
          />
          <q-btn
            color="red-8"
            text-color="white"
            icon="exit_to_app"
            :label="t.exit"
            @click="exitGame"
            class="touch-btn toolbar-btn text-weight-bold"
            unelevated
          />
        </div>
      </section>

      <!-- Banner de Status -->
      <div class="status-ribbon row items-center justify-between no-wrap">
        <span class="status-text ellipsis">{{ mensagemStatus }}</span>
        <span class="phase-tag">{{ faseAtualTexto }}</span>
      </div>

      <!-- Mesa de Jogo -->
      <main class="table-felt col column justify-between items-center">
        <div v-if="temAjileyInstantaneo" class="ajiley-banner text-center">
          <div class="ajiley-banner-title">{{ t.instantAjileyBanner }}</div>
          <div class="ajiley-banner-sub">{{ mensajeAjileyInstantaneo }}</div>
        </div>

        <!-- Mão da IA -->
        <div class="hand-zone column items-center">
          <div class="zone-label">{{ t.opponentAi }} · {{ t.cardsLabel }}: {{ maoAI.length }}</div>
          <div class="cards-row row justify-center no-wrap">
            <div
              v-for="(carta, idx) in maoAI"
              :key="'ai-' + idx"
              class="card-slot"
              :class="
                faseJogo === 'SHOWDOWN' || faseJogo === 'FIN_PARTIDA' || temAjileyInstantaneo
                  ? 'card-face ai-card'
                  : 'card-back'
              "
            >
              <img
                v-if="faseJogo === 'SHOWDOWN' || faseJogo === 'FIN_PARTIDA' || temAjileyInstantaneo"
                :src="cartasAtlasSrc"
                class="atlas-img"
                :style="getSpriteStyle(carta)"
                alt=""
              />
              <div v-else class="card-back-pattern">
                <span class="card-back-emblem">51</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Centro da Mesa: Resultado ou Controles da Rodada -->
        <div class="center-stage row justify-center items-center full-width">
          <div
            v-if="faseJogo === 'SHOWDOWN'"
            class="result-card column items-center"
            :class="{ 'is-win': vitoriaMaoAtual }"
          >
            <div class="result-title">{{ t.handResultTitle }} {{ maoAtual }}</div>
            <div class="result-body text-center">
              {{ mensagemResultado }}
            </div>
            <q-btn
              color="amber-5"
              text-color="dark"
              icon="navigate_next"
              :disable="isPausedByGamealia"
              :label="maoAtual === 3 && totalHumano === totalIA ? t.playTiebreakerHand : t.nextHand"
              @click="iniciarProximaMano"
              class="touch-btn result-cta text-weight-bold"
              unelevated
            />
          </div>

          <div
            v-else-if="faseJogo === 'FIN_PARTIDA'"
            class="result-card column items-center"
            :class="totalHumano > totalIA ? 'is-glory' : 'is-win'"
          >
            <div class="result-title">
              {{ t.matchFinishedTitle }}
            </div>
            <div class="result-body text-center">
              {{ mensagemResultadoFinal }}
            </div>
            <q-btn
              color="green-6"
              text-color="white"
              icon="replay"
              :disable="isPausedByGamealia"
              :label="t.playNewMatch"
              @click="reiniciarPartidaCompleta"
              class="touch-btn result-cta text-weight-bold"
              unelevated
            />
          </div>

          <template v-else>
            <div
              v-if="
                (faseJogo === 'APUESTA_1' ||
                  faseJogo === 'APUESTA_2' ||
                  faseJogo === 'APUESTA_3') &&
                !turnoAguardandoIA &&
                !isPausedByGamealia
              "
              class="bet-actions-grid"
            >
              <q-btn
                color="green-6"
                text-color="white"
                icon="paid"
                :label="t.betCall10"
                @click="apostar(10)"
                class="touch-btn bet-btn text-weight-bold"
                unelevated
              />
              <q-btn
                color="amber-6"
                text-color="dark"
                icon="trending_up"
                :label="t.doubleBet20"
                @click="duplicarApuesta"
                class="touch-btn bet-btn text-weight-bold"
                unelevated
              />
              <q-btn
                color="red-7"
                text-color="white"
                icon="block"
                :label="t.foldPass"
                @click="passarRodada"
                class="touch-btn bet-btn bet-btn-fold text-weight-bold"
                unelevated
              />
            </div>

            <div v-else-if="turnoAguardandoIA" class="thinking-pill row items-center">
              <q-spinner-dots color="amber-4" size="18px" class="q-mr-xs" />
              <span>{{ t.aiThinking }}</span>
            </div>

            <div
              v-else-if="faseJogo === 'DESCARTE' && !turnoAguardandoIA && !isPausedByGamealia"
              class="discard-bar column items-center"
            >
              <span class="discard-hint text-center">{{ t.selectCardsPrompt }}</span>
              <q-btn
                color="amber-5"
                text-color="dark"
                icon="swap_horiz"
                :label="t.confirmDiscard"
                @click="executarDescarte"
                class="touch-btn discard-cta text-weight-bold"
                unelevated
              />
            </div>
          </template>
        </div>

        <!-- Mão do Jogador -->
        <div class="hand-zone column items-center">
          <div class="zone-label">
            {{ t.yourHand }}
            <span
              v-if="faseJogo === 'DESCARTE' && !turnoAguardandoIA && !isPausedByGamealia"
              class="swap-hint"
            >
              · {{ t.clickToSwap }}
            </span>
          </div>
          <div class="cards-row row justify-center no-wrap">
            <button
              v-for="(carta, index) in maoHumano"
              :key="'humano-' + index"
              type="button"
              class="card-slot card-face player-card"
              :class="{
                'is-selected': cartasSelecionadasDescarte.includes(index),
                'is-disabled': faseJogo !== 'DESCARTE' || turnoAguardandoIA || isPausedByGamealia,
              }"
              :disabled="faseJogo !== 'DESCARTE' || turnoAguardandoIA || isPausedByGamealia"
              @click="toggleSelecionarCarta(index)"
            >
              <img :src="cartasAtlasSrc" class="atlas-img" :style="getSpriteStyle(carta)" alt="" />
              <span v-if="cartasSelecionadasDescarte.includes(index)" class="selected-badge">
                ✓
              </span>
            </button>
          </div>
        </div>
      </main>

      <!-- Modal de Regras -->
      <q-dialog v-model="mostrarRegras">
        <q-card class="rules-dialog text-white">
          <q-card-section class="row items-center justify-between q-pb-xs">
            <div class="text-subtitle1 text-amber-4 text-weight-bold">
              {{ t.rulesTitle }}
            </div>
            <q-btn icon="close" flat round dense color="grey-4" v-close-popup />
          </q-card-section>

          <q-card-section class="rules-scroll q-pt-xs">
            <div class="column q-gutter-xs text-grey-2 text-body2">
              <div v-for="(linha, i) in regrasLinhas" :key="i" class="rule-line">
                {{ linha }}
              </div>
            </div>
          </q-card-section>

          <q-card-actions align="right" class="q-px-md q-pb-md">
            <q-btn
              color="amber-5"
              text-color="dark"
              :label="t.gotIt"
              v-close-popup
              class="touch-btn text-weight-bold q-px-lg"
              unelevated
            />
          </q-card-actions>
        </q-card>
      </q-dialog>
    </div>
  </q-page>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import confetti from 'canvas-confetti';
import { useGamealia } from '../composables/useGamealia';
import { useAjileySound } from '../composables/useAjileySound';
import { AJILEY_LOCALE_COPY, type AjileyLocaleCopy } from '../i18n/ajiley';

interface ConfettiBurstOptions {
  particleCount: number;
  angle: number;
  spread: number;
  origin: { x: number; y: number };
  colors: string[];
}

const fireConfetti = (opts: ConfettiBurstOptions): void => {
  const fn = confetti as unknown as (options: ConfettiBurstOptions) => unknown;
  void fn(opts);
};

const cartasAtlasSrc = `${import.meta.env.BASE_URL}images/cartasTruco.png`.replace(
  /([^:]\/)\/+/g,
  '$1',
);

const router = useRouter();
const isMuted = ref(false);
const isPausedByGamealia = ref(false);
let activeGameplayReported = false;

let pendingTimeoutId: number | null = null;
let pendingTimeoutCallback: (() => void) | null = null;
let pendingTimeoutDeadline = 0;
let remainingTimeoutMs = 0;

let confettiRafId: number | null = null;
let confettiEndTime = 0;

const vitoriaMaoAtual = ref(false);

function stopWinEffects(): void {
  confettiEndTime = 0;
  vitoriaMaoAtual.value = false;
  if (confettiRafId !== null) {
    cancelAnimationFrame(confettiRafId);
    confettiRafId = null;
  }
}

function clearPendingTimeout(): void {
  if (pendingTimeoutId !== null) {
    window.clearTimeout(pendingTimeoutId);
    pendingTimeoutId = null;
  }
  pendingTimeoutCallback = null;
  pendingTimeoutDeadline = 0;
  remainingTimeoutMs = 0;
}

function scheduleManagedTimeout(fn: () => void, delayMs: number): void {
  clearPendingTimeout();
  pendingTimeoutCallback = fn;
  remainingTimeoutMs = Math.max(0, delayMs);

  if (isPausedByGamealia.value) return;

  pendingTimeoutDeadline = Date.now() + remainingTimeoutMs;
  pendingTimeoutId = window.setTimeout(() => {
    const cb = pendingTimeoutCallback;
    clearPendingTimeout();
    cb?.();
  }, remainingTimeoutMs);
}

function pauseManagedTimeout(): void {
  if (pendingTimeoutId !== null) {
    window.clearTimeout(pendingTimeoutId);
    pendingTimeoutId = null;
    remainingTimeoutMs = Math.max(0, pendingTimeoutDeadline - Date.now());
    pendingTimeoutDeadline = 0;
  }
}

function resumeManagedTimeout(): void {
  if (
    !isPausedByGamealia.value &&
    pendingTimeoutCallback !== null &&
    pendingTimeoutId === null &&
    remainingTimeoutMs > 0
  ) {
    pendingTimeoutDeadline = Date.now() + remainingTimeoutMs;
    const cb = pendingTimeoutCallback;
    const ms = remainingTimeoutMs;
    pendingTimeoutId = window.setTimeout(() => {
      clearPendingTimeout();
      cb();
    }, ms);
  }
}

function applyMuteState(muted: boolean): void {
  isMuted.value = muted;
  if (muted) {
    stopWinEffects();
  }
}

const gamealia = useGamealia({
  onMute: () => applyMuteState(true),
  onUnmute: () => applyMuteState(false),
  onPause: () => {
    isPausedByGamealia.value = true;
    stopWinEffects();
    pauseManagedTimeout();
  },
  onResume: () => {
    isPausedByGamealia.value = false;
    resumeManagedTimeout();
  },
});

const sound = useAjileySound({ isMuted, isPaused: isPausedByGamealia });

const t = computed<AjileyLocaleCopy>(
  () => AJILEY_LOCALE_COPY[gamealia.locale.value] ?? AJILEY_LOCALE_COPY.es,
);

const regrasLinhas = computed(() =>
  t.value.rulesBody
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .split('\n')
    .map((item) => item.trim())
    .filter(Boolean),
);

function formatPlainResult(rawText: string): string {
  return rawText
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .trim();
}

const fichasHumano = ref(300);
const fichasIA = ref(300);
const pote = ref(0);
const maoAtual = ref(1);

const historicoHumano = ref<number[]>([0, 0, 0]);
const historicoIA = ref<number[]>([0, 0, 0]);
const showTiebreakerColumn = computed(
  () => historicoHumano.value.length > 3 || maoAtual.value === 4,
);
const totalHumano = computed(() => historicoHumano.value.reduce((a, b) => a + b, 0));
const totalIA = computed(() => historicoIA.value.reduce((a, b) => a + b, 0));

const faseJogo = ref('INICIAL');
const mensagemStatus = ref('');
const turnoAguardandoIA = ref(false);

const maoHumano = ref<string[]>([]);
const maoAI = ref<string[]>([]);
const cartasSelecionadasDescarte = ref<number[]>([]);
let baralhoAtual: string[] = [];

const mostrarRegras = ref(false);
const mensagemResultado = ref('');
const mensagemResultadoFinal = ref('');

const temAjileyInstantaneo = ref(false);
const mensajeAjileyInstantaneo = ref('');

const naipes = ['copa', 'oro', 'espada', 'basto'];
const valoresValidos = [1, 2, 3, 4, 5, 6, 7, 10, 11, 12];

const faseAtualTexto = computed(() => {
  switch (faseJogo.value) {
    case 'APUESTA_1':
      return t.value.phaseBet1;
    case 'APUESTA_2':
      return t.value.phaseBet2;
    case 'DESCARTE':
      return t.value.phaseDiscard;
    case 'APUESTA_3':
      return t.value.phaseBet3;
    case 'SHOWDOWN':
      return t.value.phaseShowdown;
    default:
      return t.value.waitingPhase;
  }
});

const isActiveGameplayPhase = computed(
  () =>
    !mostrarRegras.value &&
    !isPausedByGamealia.value &&
    (faseJogo.value === 'APUESTA_1' ||
      faseJogo.value === 'APUESTA_2' ||
      faseJogo.value === 'DESCARTE' ||
      faseJogo.value === 'APUESTA_3'),
);

watch(
  isActiveGameplayPhase,
  (active) => {
    if (active && !activeGameplayReported) {
      activeGameplayReported = true;
      gamealia.gameplayStart();
    } else if (!active && activeGameplayReported) {
      activeGameplayReported = false;
      gamealia.gameplayStop();
    }
  },
  { immediate: true },
);

watch(
  () => gamealia.locale.value,
  () => {
    if (faseJogo.value === 'INICIAL') {
      mensagemStatus.value = t.value.initialPrompt;
    }
  },
  { immediate: true },
);

function toggleMuteManual(): void {
  applyMuteState(!isMuted.value);
}

const getSpriteStyle = (carta: string) => {
  if (!carta) return {};
  const partes = carta.split('_');
  const num = parseInt(partes[0] ?? '1', 10);
  const naipe = (partes[1] ?? '').toLowerCase();

  let linha = 0;
  if (naipe === 'copa') linha = 0;
  else if (naipe === 'oro' || naipe === 'ouro') linha = 1;
  else if (naipe === 'espada') linha = 2;
  else if (naipe === 'basto') linha = 3;

  let coluna = num - 1;
  if (num >= 10) coluna = num - 3;

  return {
    transform: `translate(${-coluna * 10}%, ${-linha * 25}%)`,
  };
};

const criarBaralhoAjiley = () => {
  const baralho: string[] = [];
  for (const naipe of naipes) {
    for (const val of valoresValidos) {
      baralho.push(`${val}_${naipe}`);
    }
  }
  return baralho.sort(() => 0.5 - Math.random());
};

const triggerWinEffects = (intensity: 'hand' | 'match' = 'match') => {
  if (isMuted.value || isPausedByGamealia.value) return;

  const prevRaf = confettiRafId;
  confettiRafId = null;
  if (prevRaf !== null) {
    cancelAnimationFrame(prevRaf);
  }

  const durationSec = intensity === 'hand' ? 1.6 : 4.5;
  const particleCount = intensity === 'hand' ? 12 : 25;
  confettiEndTime = Date.now() + durationSec * 1000;

  const frame = () => {
    if (isMuted.value || isPausedByGamealia.value || Date.now() >= confettiEndTime) {
      confettiRafId = null;
      return;
    }

    fireConfetti({
      particleCount,
      angle: 60,
      spread: 75,
      origin: { x: 0, y: 0.7 },
      colors: ['#ffd700', '#ff4500', '#00ffcc', '#ffffff', '#ff69b4'],
    });
    fireConfetti({
      particleCount,
      angle: 120,
      spread: 75,
      origin: { x: 1, y: 0.7 },
      colors: ['#ffd700', '#ff4500', '#00ffcc', '#ffffff', '#ff69b4'],
    });

    confettiRafId = requestAnimationFrame(frame);
  };

  confettiRafId = requestAnimationFrame(frame);
};

function setHandHistory(humanPts: number, aiPts: number): void {
  const idxMao = maoAtual.value - 1;
  while (historicoHumano.value.length <= idxMao) {
    historicoHumano.value.push(0);
    historicoIA.value.push(0);
  }
  historicoHumano.value[idxMao] = humanPts;
  historicoIA.value[idxMao] = aiPts;
}

function collectChipsToPot(amount: number): void {
  const humanTake = Math.min(fichasHumano.value, amount);
  const aiTake = Math.min(fichasIA.value, amount);
  fichasHumano.value -= humanTake;
  fichasIA.value -= aiTake;
  pote.value += humanTake + aiTake;
}

const reiniciarPartidaCompleta = () => {
  clearPendingTimeout();
  stopWinEffects();
  fichasHumano.value = 300;
  fichasIA.value = 300;
  pote.value = 0;
  maoAtual.value = 1;
  historicoHumano.value = [0, 0, 0];
  historicoIA.value = [0, 0, 0];
  iniciarMao();
};

const iniciarMao = () => {
  clearPendingTimeout();
  stopWinEffects();
  cartasSelecionadasDescarte.value = [];
  temAjileyInstantaneo.value = false;

  collectChipsToPot(10);

  turnoAguardandoIA.value = false;
  baralhoAtual = criarBaralhoAjiley();

  maoHumano.value = [baralhoAtual.pop()!, baralhoAtual.pop()!];
  maoAI.value = [baralhoAtual.pop()!, baralhoAtual.pop()!];
  sound.playDeal();

  faseJogo.value = 'APUESTA_1';
  mensagemStatus.value = t.value.handStartedStatus(maoAtual.value, t.value.phaseBet1);

  verificarAjileyInstantaneo();
};

const verificarAjileyInstantaneo = () => {
  const resHumano = avaliarMaoAjiley(maoHumano.value);
  const resAI = avaliarMaoAjiley(maoAI.value);

  if (resHumano.pontos === 51 || resAI.pontos === 51) {
    temAjileyInstantaneo.value = true;
    faseJogo.value = 'SHOWDOWN';
    setHandHistory(resHumano.pontos, resAI.pontos);

    if (resHumano.pontos === 51 && resAI.pontos === 51) {
      vitoriaMaoAtual.value = true;
      mensajeAjileyInstantaneo.value = t.value.bothAjileyBanner;
      mensagemResultado.value = formatPlainResult(
        t.value.bothAjileyResult(resHumano.pontos, resHumano.naipe),
      );
    } else if (resHumano.pontos === 51) {
      vitoriaMaoAtual.value = true;
      mensajeAjileyInstantaneo.value = t.value.playerAjileyBanner(maoAtual.value);
      mensagemResultado.value = formatPlainResult(t.value.playerAjileyResult(resHumano.naipe));
    } else {
      vitoriaMaoAtual.value = false;
      mensajeAjileyInstantaneo.value = t.value.aiAjileyBanner(resAI.naipe);
      mensagemResultado.value = formatPlainResult(t.value.aiAjileyResult(resAI.naipe));
    }

    sound.playAjiley51();
    triggerWinEffects('match');

    if ((maoAtual.value >= 3 && totalHumano.value !== totalIA.value) || maoAtual.value >= 4) {
      scheduleManagedTimeout(() => verificarFimPartida(), 1500);
    }
  }
};

const iniciarProximaMano = () => {
  maoAtual.value++;
  if (maoAtual.value === 4 && totalHumano.value === totalIA.value) {
    while (historicoHumano.value.length < 4) {
      historicoHumano.value.push(0);
      historicoIA.value.push(0);
    }
    iniciarMao();
  } else if (maoAtual.value > 3 && totalHumano.value !== totalIA.value) {
    verificarFimPartida();
  } else if (maoAtual.value > 4) {
    verificarFimPartida();
  } else {
    iniciarMao();
  }
};

const resolverApuestaComIA = (valor: number, duplicada: boolean) => {
  if (turnoAguardandoIA.value || isPausedByGamealia.value) return;
  collectChipsToPot(valor);
  sound.playBet(duplicada);

  if (duplicada) {
    mensagemStatus.value = t.value.doubleBet20;
  }

  turnoAguardandoIA.value = true;
  mensagemStatus.value = t.value.aiThinking;

  scheduleManagedTimeout(() => {
    turnoAguardandoIA.value = false;
    const resAI = avaliarMaoAjiley(maoAI.value);

    const limiarPuntuacao = duplicada ? 30 : faseJogo.value === 'APUESTA_1' ? 10 : 25;
    const chancePassar = duplicada ? 0.6 : 0.4;
    const decidePassar = resAI.pontos < limiarPuntuacao && Math.random() < chancePassar;

    if (decidePassar) {
      mensagemStatus.value = duplicada ? t.value.aiFoldedDoubleStatus : t.value.aiFoldedStatus;
      const resHumanoTemp = avaliarMaoAjiley(maoHumano.value);
      setHandHistory(resHumanoTemp.pontos, resAI.pontos);

      mensagemResultado.value = formatPlainResult(
        duplicada ? t.value.aiFoldedDoubleResult : t.value.aiFoldedResult,
      );

      if ((maoAtual.value >= 3 && totalHumano.value !== totalIA.value) || maoAtual.value >= 4) {
        verificarFimPartida();
      } else {
        vitoriaMaoAtual.value = true;
        sound.playWinHand();
        triggerWinEffects('hand');
        faseJogo.value = 'SHOWDOWN';
      }
      return;
    }

    if (faseJogo.value === 'APUESTA_1') {
      mensagemStatus.value = duplicada
        ? t.value.aiAcceptedDoubleStatus
        : t.value.aiAcceptedDealStatus;
      scheduleManagedTimeout(() => {
        maoHumano.value.push(baralhoAtual.pop()!, baralhoAtual.pop()!, baralhoAtual.pop()!);
        maoAI.value.push(baralhoAtual.pop()!, baralhoAtual.pop()!, baralhoAtual.pop()!);
        sound.playDeal();

        verificarAjileyInstantaneo();
        if (temAjileyInstantaneo.value) return;

        faseJogo.value = 'APUESTA_2';
        mensagemStatus.value = t.value.phaseBet2;
      }, 1000);
    } else if (faseJogo.value === 'APUESTA_2') {
      faseJogo.value = 'DESCARTE';
      mensagemStatus.value = `${t.value.selectCardsPrompt} ${t.value.confirmDiscard}.`;
    } else if (faseJogo.value === 'APUESTA_3') {
      faseJogo.value = 'SHOWDOWN';
      calcularResultadoFinal();
    }
  }, 1200);
};

const apostar = (valor: number) => {
  resolverApuestaComIA(valor, false);
};

const duplicarApuesta = () => {
  resolverApuestaComIA(20, true);
};

const passarRodada = () => {
  clearPendingTimeout();
  turnoAguardandoIA.value = false;
  vitoriaMaoAtual.value = false;
  sound.playFold();
  mensagemStatus.value = t.value.playerFoldedStatus;

  const resHumanoTemp = avaliarMaoAjiley(maoHumano.value);
  const resAITemp = avaliarMaoAjiley(maoAI.value);
  setHandHistory(resHumanoTemp.pontos, resAITemp.pontos);

  mensagemResultado.value = formatPlainResult(t.value.playerFoldedResult);

  if ((maoAtual.value >= 3 && totalHumano.value !== totalIA.value) || maoAtual.value >= 4) {
    verificarFimPartida();
  } else {
    faseJogo.value = 'SHOWDOWN';
  }
};

const toggleSelecionarCarta = (index: number) => {
  if (faseJogo.value !== 'DESCARTE' || turnoAguardandoIA.value || isPausedByGamealia.value) return;
  sound.playCardSelect();
  const pos = cartasSelecionadasDescarte.value.indexOf(index);
  if (pos > -1) {
    cartasSelecionadasDescarte.value.splice(pos, 1);
  } else {
    cartasSelecionadasDescarte.value.push(index);
  }
};

const executarDescarte = () => {
  for (const idx of cartasSelecionadasDescarte.value) {
    const novaCarta = baralhoAtual.pop();
    if (novaCarta) {
      maoHumano.value[idx] = novaCarta;
    }
  }
  cartasSelecionadasDescarte.value = [];

  const resAI = avaliarMaoAjiley(maoAI.value);
  maoAI.value = maoAI.value.filter(
    (carta) => carta === '7_oro' || carta === '7_oros' || carta.split('_')[1] === resAI.naipe,
  );
  while (maoAI.value.length < 5) {
    const novaCartaAI = baralhoAtual.pop();
    if (novaCartaAI) maoAI.value.push(novaCartaAI);
  }
  sound.playDiscard();

  verificarAjileyInstantaneo();
  if (temAjileyInstantaneo.value) return;

  faseJogo.value = 'APUESTA_3';
  mensagemStatus.value = t.value.phaseBet3;
};

const calcularPontosCarta = (carta: string) => {
  const val = parseInt(carta.split('_')[0] ?? '0', 10);
  if (val === 1) return 11;
  if (val === 7) return 7;
  if (val === 6) return 6;
  return 10;
};

const avaliarMaoAjiley = (mao: string[]) => {
  const somasPorNaipe: Record<string, number> = { copa: 0, oro: 0, espada: 0, basto: 0 };
  let temComodin = false;

  for (const carta of mao) {
    if (carta === '7_oro' || carta === '7_oros') {
      temComodin = true;
      continue;
    }
    const partes = carta.split('_');
    const naipe = partes[1];
    if (!naipe || somasPorNaipe[naipe] === undefined) continue;
    const pts = calcularPontosCarta(carta);
    somasPorNaipe[naipe] += pts;
  }

  let melhorNaipe = 'copa';
  let maiorSoma = 0;
  for (const n in somasPorNaipe) {
    const soma = somasPorNaipe[n] ?? 0;
    if (soma > maiorSoma) {
      maiorSoma = soma;
      melhorNaipe = n;
    }
  }

  if (temComodin) {
    maiorSoma += 10;
  }

  return { pontos: maiorSoma, naipe: melhorNaipe, temAjiley: maiorSoma === 51 };
};

const calcularResultadoFinal = () => {
  const resHumano = avaliarMaoAjiley(maoHumano.value);
  const resAI = avaliarMaoAjiley(maoAI.value);
  setHandHistory(resHumano.pontos, resAI.pontos);

  let resultado =
    formatPlainResult(t.value.handScoreLine(t.value.you, resHumano.pontos, resHumano.naipe)) +
    '\n' +
    formatPlainResult(t.value.handScoreLine(t.value.ai, resAI.pontos, resAI.naipe));

  if (resHumano.pontos > resAI.pontos) {
    resultado += '\n' + formatPlainResult(t.value.youWonHand(maoAtual.value));
    vitoriaMaoAtual.value = true;
    sound.playWinHand();
    triggerWinEffects('hand');
  } else if (resHumano.pontos < resAI.pontos) {
    resultado += '\n' + formatPlainResult(t.value.aiWonHand(maoAtual.value));
    vitoriaMaoAtual.value = false;
    sound.playLoseHand();
  } else {
    resultado += '\n' + `${t.value.hand} ${maoAtual.value}: ${resHumano.pontos} pts`;
    vitoriaMaoAtual.value = false;
  }

  mensagemResultado.value = resultado;

  if (
    maoAtual.value >= 3 &&
    totalHumano.value === totalIA.value &&
    historicoHumano.value.length === 3
  ) {
    faseJogo.value = 'SHOWDOWN';
    mensagemStatus.value = t.value.tiebreakerTriggeredStatus;
  } else if (maoAtual.value >= 3 && totalHumano.value !== totalIA.value) {
    verificarFimPartida();
  } else if (maoAtual.value >= 4) {
    verificarFimPartida();
  } else {
    faseJogo.value = 'SHOWDOWN';
    mensagemStatus.value = t.value.handFinishedStatus(maoAtual.value);
  }
};

const verificarFimPartida = () => {
  faseJogo.value = 'FIN_PARTIDA';
  let finalMsg = formatPlainResult(
    t.value.matchSummaryHeader(
      t.value.gridTotal,
      t.value.you,
      totalHumano.value,
      t.value.ai,
      totalIA.value,
    ),
  );

  const premioPozoTotal = pote.value;
  pote.value = 0;

  if (totalHumano.value > totalIA.value) {
    fichasHumano.value += premioPozoTotal;
    finalMsg += '\n' + formatPlainResult(t.value.epicWinText(premioPozoTotal, t.value.chipsUnit));
    sound.playMatchWin();
    triggerWinEffects('match');
  } else if (totalHumano.value < totalIA.value) {
    fichasIA.value += premioPozoTotal;
    finalMsg +=
      '\n' + formatPlainResult(t.value.aiWinMatchText(premioPozoTotal, t.value.chipsUnit));
    sound.playLoseHand();
  } else {
    const mitad = Math.floor(premioPozoTotal / 2);
    fichasHumano.value += mitad;
    fichasIA.value += mitad;
    finalMsg += '\n' + formatPlainResult(t.value.tieMatchText(premioPozoTotal, t.value.chipsUnit));
  }

  mensagemResultadoFinal.value = finalMsg;
  mensagemStatus.value = t.value.matchFinishedStatus;
};

const exitGame = () => {
  clearPendingTimeout();
  stopWinEffects();
  if (activeGameplayReported) {
    activeGameplayReported = false;
    gamealia.gameplayStop();
  }
  void router.replace('/').catch(() => {
    // Ignora navegação redundante ou cancelada
  });
};

onMounted(async () => {
  await gamealia.init();
  reiniciarPartidaCompleta();
  gamealia.loadingStop();
});

onUnmounted(() => {
  clearPendingTimeout();
  stopWinEffects();
  if (activeGameplayReported) {
    activeGameplayReported = false;
    gamealia.gameplayStop();
  }
});
</script>

<style scoped>
.ajiley-page {
  background:
    radial-gradient(circle at 50% 15%, rgba(245, 158, 11, 0.14), transparent 45%),
    radial-gradient(circle at 50% 65%, #12357a 0%, #061233 72%, #03091c 100%);
  height: 100dvh;
  max-height: 100dvh;
  width: 100%;
  padding: env(safe-area-inset-top, 4px) 6px env(safe-area-inset-bottom, 6px);
  overflow: hidden;
  box-sizing: border-box;
  user-select: none;
  -webkit-user-select: none;
}

.game-shell {
  width: 100%;
  max-width: 820px;
  height: 100%;
  max-height: 100%;
  min-height: 0;
  background: linear-gradient(180deg, rgba(16, 36, 92, 0.95) 0%, rgba(8, 20, 56, 0.97) 100%);
  border: 1px solid rgba(251, 191, 36, 0.28);
  border-radius: 14px;
  padding: 6px 8px 8px;
  gap: 4px;
  overflow: hidden;
  box-shadow:
    0 18px 40px rgba(0, 0, 0, 0.65),
    inset 0 1px 0 rgba(255, 255, 255, 0.12);
}

.top-title-bar {
  background: rgba(2, 6, 23, 0.72);
  border: 1px solid rgba(251, 191, 36, 0.28);
  border-radius: 8px;
  padding: 3px 8px;
  gap: 6px;
  flex: 0 0 auto;
}

.game-main-title {
  font-size: clamp(12px, 2vw, 15px);
  font-weight: 800;
  line-height: 1.15;
  color: #fef08a;
  letter-spacing: 0.02em;
}

.min-w-0 {
  min-width: 0;
}

.shrink-0 {
  flex-shrink: 0;
}

.top-hud {
  gap: 6px;
  flex: 0 0 auto;
}

.score-panel {
  background: rgba(3, 10, 28, 0.8);
  border: 1px solid rgba(251, 191, 36, 0.36);
  border-radius: 8px;
  padding: 2px 5px;
  min-width: 0;
}

.score-table {
  width: 100%;
  font-size: 10px;
  border-collapse: collapse;
  color: #f8fafc;
}

.score-table th,
.score-table td {
  padding: 1px 3px;
  text-align: center;
  line-height: 1.15;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
}

.score-table th {
  color: #fbbf24;
  font-weight: 700;
  border-bottom: 1px solid rgba(251, 191, 36, 0.25);
}

.score-table tbody tr:last-child td {
  border-bottom: none;
}

.player-name-cell {
  text-align: left !important;
  color: #e2e8f0;
  white-space: nowrap;
}

.total-cell {
  color: #fde68a;
  background: rgba(251, 191, 36, 0.1);
}

.pot-and-meta {
  flex-shrink: 0;
  gap: 3px;
}

.pot-pill {
  background: linear-gradient(135deg, rgba(120, 53, 15, 0.94), rgba(69, 26, 3, 0.96));
  border: 1px solid rgba(251, 191, 36, 0.65);
  border-radius: 999px;
  padding: 2px 9px;
  font-size: 10px;
}

.pot-label {
  font-weight: 700;
  color: #fcd34d;
  text-transform: uppercase;
}

.pot-value {
  font-weight: 800;
  color: #ffffff;
}

.chips-mini {
  gap: 4px;
  font-size: 10px;
  color: #cbd5e1;
}

.chip-mini {
  background: rgba(3, 10, 28, 0.72);
  border: 1px solid rgba(255, 255, 255, 0.14);
  border-radius: 999px;
  padding: 1px 7px;
  white-space: nowrap;
}

.hand-badge {
  font-size: 10px;
  font-weight: 700;
  color: #fbbf24;
  background: rgba(251, 191, 36, 0.16);
  border: 1px solid rgba(251, 191, 36, 0.35);
  padding: 1px 7px;
  border-radius: 999px;
  white-space: nowrap;
  flex-shrink: 0;
}

.controls-bar {
  flex: 0 0 auto;
}

.toolbar-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 4px;
  width: 100%;
}

.touch-btn {
  min-height: 32px;
  border-radius: 8px !important;
  font-size: 10.5px !important;
  padding: 2px 6px !important;
  touch-action: manipulation;
}

.toolbar-btn :deep(.q-btn__content) {
  flex-wrap: nowrap;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.status-ribbon {
  background: rgba(2, 6, 23, 0.72);
  border: 1px solid rgba(251, 191, 36, 0.28);
  border-left: 3px solid #fbbf24;
  border-radius: 7px;
  padding: 3px 8px;
  gap: 6px;
  flex: 0 0 auto;
}

.status-text {
  font-size: 11px;
  font-weight: 600;
  color: #fde68a;
  line-height: 1.2;
}

.phase-tag {
  font-size: 9px;
  font-weight: 800;
  text-transform: uppercase;
  color: #0f172a;
  background: #fbbf24;
  padding: 1px 7px;
  border-radius: 999px;
  white-space: nowrap;
  flex-shrink: 0;
}

.table-felt {
  position: relative;
  width: 100%;
  flex: 1 1 auto;
  min-height: 0;
  padding: 6px 8px;
  overflow: hidden;
  background: radial-gradient(
    ellipse at center,
    rgba(22, 118, 90, 0.96) 0%,
    rgba(9, 63, 47, 0.98) 68%,
    rgba(4, 34, 25, 1) 100%
  );
  border: 2px solid rgba(212, 175, 55, 0.5);
  border-radius: 14px;
  box-shadow:
    inset 0 0 36px rgba(0, 0, 0, 0.55),
    inset 0 0 0 2px rgba(255, 255, 255, 0.06);
}

.ajiley-banner {
  background: linear-gradient(
    90deg,
    rgba(245, 158, 11, 0.25),
    rgba(251, 191, 36, 0.42),
    rgba(245, 158, 11, 0.25)
  );
  border: 1.5px solid #fde047;
  border-radius: 8px;
  padding: 4px 8px;
  width: 100%;
  max-width: 440px;
  animation: ajileyPulse 1.1s infinite alternate;
}

.ajiley-banner-title {
  font-size: 12px;
  font-weight: 900;
  color: #fef08a;
  letter-spacing: 0.06em;
}

.ajiley-banner-sub {
  font-size: 11px;
  font-weight: 600;
  color: #ffffff;
}

.hand-zone {
  width: 100%;
  flex: 0 0 auto;
  min-height: 0;
}

.zone-label {
  font-size: 10px;
  font-weight: 700;
  color: #bae6fd;
  letter-spacing: 0.03em;
  margin-bottom: 3px;
  text-align: center;
}

.swap-hint {
  color: #fde047;
}

.cards-row {
  width: 100%;
  gap: clamp(3px, 1vw, 8px);
}

.card-slot {
  position: relative;
  aspect-ratio: 3 / 4;
  height: clamp(62px, 15.5dvh, 108px);
  width: auto;
  max-width: 18vw;
  border-radius: 8px;
  overflow: hidden;
  padding: 0;
  flex-shrink: 1;
  transition:
    transform 0.14s ease,
    box-shadow 0.14s ease,
    border-color 0.14s ease;
}

.card-back {
  background: linear-gradient(145deg, #1d4ed8 0%, #1e3a8a 100%);
  border: 2px solid rgba(253, 230, 138, 0.58);
  box-shadow: 0 5px 12px rgba(0, 0, 0, 0.45);
  display: flex;
  align-items: center;
  justify-content: center;
}

.card-back-pattern {
  width: calc(100% - 6px);
  height: calc(100% - 6px);
  border: 1px dashed rgba(253, 230, 138, 0.55);
  border-radius: 5px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.card-back-emblem {
  font-size: 12px;
  font-weight: 900;
  color: rgba(254, 240, 138, 0.88);
}

.card-face {
  background-color: #ffffff;
  border: 2px solid rgba(255, 255, 255, 0.9);
  box-shadow: 0 6px 14px rgba(0, 0, 0, 0.5);
}

.player-card {
  appearance: none;
  cursor: pointer;
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;
}

.player-card:hover:not(.is-disabled) {
  transform: translateY(-5px);
}

.player-card.is-selected {
  transform: translateY(-6px);
  border-color: #fbbf24;
  box-shadow:
    0 0 0 2px rgba(251, 191, 36, 0.55),
    0 10px 18px rgba(0, 0, 0, 0.65);
}

.player-card.is-disabled {
  cursor: default;
}

.selected-badge {
  position: absolute;
  top: 2px;
  right: 2px;
  width: 16px;
  height: 16px;
  border-radius: 999px;
  background: #f59e0b;
  color: #0f172a;
  font-size: 10px;
  font-weight: 900;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.5);
}

.atlas-img {
  position: absolute;
  top: 0;
  left: 0;
  width: 1000%;
  height: 400%;
  max-width: none;
  pointer-events: none;
}

.center-stage {
  min-height: 0;
  flex: 1 1 auto;
  padding: 2px 0;
}

.bet-actions-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 6px;
  width: 100%;
  max-width: 460px;
}

.bet-btn {
  min-height: 36px;
  font-size: 11px !important;
}

.thinking-pill {
  background: rgba(2, 6, 23, 0.82);
  border: 1px solid rgba(251, 191, 36, 0.45);
  border-radius: 999px;
  padding: 6px 14px;
  font-size: 11px;
  font-weight: 600;
  color: #fde68a;
}

.discard-bar {
  background: rgba(2, 6, 23, 0.78);
  border: 1px solid rgba(253, 224, 71, 0.38);
  border-radius: 10px;
  padding: 6px 10px;
  gap: 6px;
  width: 100%;
  max-width: 400px;
}

.discard-hint {
  font-size: 11px;
  font-weight: 600;
  color: #fef08a;
}

.discard-cta {
  width: 100%;
  min-height: 36px;
}

.result-card {
  width: 100%;
  max-width: 420px;
  padding: 8px 10px;
  gap: 4px;
  background: rgba(3, 10, 28, 0.95);
  border: 2px solid rgba(251, 191, 36, 0.78);
  border-radius: 12px;
  box-shadow: 0 12px 28px rgba(0, 0, 0, 0.75);
}

.result-card.is-win {
  border-color: #fbbf24;
  animation: winGlowPulse 1.3s infinite alternate;
}

.result-card.is-glory {
  border-color: #2dd4bf;
  background: radial-gradient(circle, rgba(19, 78, 74, 0.96) 0%, rgba(4, 24, 28, 0.98) 100%);
  animation: winGloryPulse 1.2s infinite alternate;
}

.result-title {
  font-size: 13px;
  font-weight: 800;
  color: #fbbf24;
  letter-spacing: 0.04em;
}

.result-body {
  font-size: 11px;
  line-height: 1.35;
  color: #f1f5f9;
  white-space: pre-line;
}

.result-cta {
  min-width: 150px;
  min-height: 34px;
}

.rules-dialog {
  width: 94vw;
  max-width: 480px;
  background: #0b1838 !important;
  border: 1px solid rgba(251, 191, 36, 0.35);
  border-radius: 16px;
}

.rules-scroll {
  max-height: 64dvh;
  overflow-y: auto;
  -webkit-overflow-scrolling: touch;
}

.rule-line {
  line-height: 1.45;
  padding: 6px 10px;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 8px;
}

@keyframes ajileyPulse {
  0% {
    box-shadow: 0 0 10px rgba(251, 191, 36, 0.35);
  }
  100% {
    box-shadow: 0 0 22px rgba(251, 191, 36, 0.75);
  }
}

@keyframes winGloryPulse {
  0% {
    box-shadow: 0 0 18px rgba(45, 212, 191, 0.55);
  }
  100% {
    box-shadow: 0 0 36px rgba(45, 212, 191, 0.95);
  }
}

@keyframes winGlowPulse {
  0% {
    box-shadow: 0 0 14px rgba(251, 191, 36, 0.5);
  }
  100% {
    box-shadow: 0 0 30px rgba(251, 191, 36, 0.85);
  }
}

@media (max-width: 599px) {
  .top-hud {
    flex-wrap: wrap;
  }

  .pot-and-meta {
    flex-direction: row !important;
    width: 100%;
    justify-content: space-between;
    align-items: center !important;
  }

  .toolbar-grid {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }

  .touch-btn {
    min-height: 30px;
    font-size: 9.5px !important;
    padding: 2px 3px !important;
  }

  .card-slot {
    height: clamp(54px, 14dvh, 92px);
    max-width: 19vw;
  }

  .bet-actions-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .bet-btn-fold {
    grid-column: 1 / -1;
  }
}

@media (max-height: 500px) and (orientation: landscape) {
  .game-shell {
    padding: 4px 6px;
    gap: 3px;
  }

  .toolbar-grid {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }

  .touch-btn {
    min-height: 28px;
  }

  .table-felt {
    padding: 4px 6px;
  }

  .card-slot {
    height: clamp(44px, 16dvh, 72px);
  }
}
</style>
