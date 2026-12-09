<template>
  <q-page class="flex flex-center text-white q-pa-xs ajiley-page">
    <div
      class="game-container column items-center q-gutter-xs q-pa-sm q-pa-md-md relative-position"
      style="max-width: 750px; width: 100%"
    >
      <!-- Grade de Pontuação -->
      <div class="score-grid-box">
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
              <td>
                <b>{{ t.you }}</b>
              </td>
              <td>{{ historicoHumano[0] || '-' }}</td>
              <td>{{ historicoHumano[1] || '-' }}</td>
              <td>{{ historicoHumano[2] || '-' }}</td>
              <td v-if="showTiebreakerColumn">{{ historicoHumano[3] || '-' }}</td>
              <td>
                <b>{{ totalHumano }}</b>
              </td>
            </tr>
            <tr>
              <td>
                <b>{{ t.ai }}</b>
              </td>
              <td>{{ historicoIA[0] || '-' }}</td>
              <td>{{ historicoIA[1] || '-' }}</td>
              <td>{{ historicoIA[2] || '-' }}</td>
              <td v-if="showTiebreakerColumn">{{ historicoIA[3] || '-' }}</td>
              <td>
                <b>{{ totalIA }}</b>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Pozo Acumulado -->
      <div class="table-pot-display-top row items-center q-px-sm q-py-xs">
        <q-icon name="casino" color="amber-4" size="xs" class="q-mr-xs" />
        <span class="text-caption text-weight-bold text-amber-3">{{ t.pot }}:</span>
        <span class="text-caption text-weight-bold text-white q-ml-xs">
          {{ pote }} {{ t.chipsUnit }}
        </span>
      </div>

      <!-- Encabezado / Título y Marcador -->
      <div
        class="column items-center q-gutter-xs w-full q-px-xs top-header-section"
        style="width: 100%"
      >
        <div class="row items-center justify-between w-full q-px-sm">
          <div class="text-subtitle1 text-weight-bold text-white tracking-wide text-shadow">
            {{ t.gameTitle }}
          </div>
          <q-badge color="amber-9" class="text-caption text-weight-bold q-px-sm">
            {{ t.hand }}: {{ maoAtual }} /
            {{ showTiebreakerColumn ? `4 (${t.tiebreaker})` : '3' }}
          </q-badge>
        </div>

        <div class="row justify-center items-center q-gutter-sm q-my-none">
          <q-chip class="game-chip dense" icon="person">
            {{ t.yourChips }}: {{ fichasHumano }}
          </q-chip>
          <q-chip class="game-chip dense" icon="smart_toy">
            {{ t.aiChips }}: {{ fichasIA }}
          </q-chip>
        </div>

        <div class="row justify-center items-center q-gutter-xs flex-wrap q-mt-xs">
          <q-btn
            color="amber-9"
            text-color="dark"
            icon="play_arrow"
            :label="t.newGame"
            :disable="turnoAguardandoIA || isPausedByGamealia"
            @click="reiniciarPartidaCompleta"
            class="action-btn text-weight-bold"
            dense
            unelevated
          />
          <q-btn
            color="cyan-8"
            icon="info"
            :label="t.rules"
            @click="mostrarRegras = true"
            class="action-btn text-weight-bold"
            dense
            unelevated
          />
          <q-btn
            :color="isMuted ? 'grey-7' : 'teal-8'"
            :icon="isMuted ? 'volume_off' : 'volume_up'"
            :label="isMuted ? t.unmute : t.mute"
            @click="toggleMuteManual"
            class="action-btn text-weight-bold"
            dense
            unelevated
          />
          <q-btn
            color="negative"
            icon="exit_to_app"
            :label="t.exit"
            @click="exitGame"
            class="action-btn text-weight-bold"
            dense
            unelevated
          />
        </div>
      </div>

      <div class="status-banner text-amber-3 text-center q-px-sm q-py-xs shadow-1">
        {{ mensagemStatus }}
      </div>

      <!-- Tapete de Juego (Mesa) -->
      <div
        class="game-table-felt column items-center q-gutter-sm q-pa-sm shadow-10"
        style="width: 100%"
      >
        <div v-if="temAjileyInstantaneo" class="ajiley-alert-box q-pa-sm text-center q-my-xs">
          <div
            class="text-h6 text-yellow-3 text-weight-bold uppercase tracking-widest text-shadow-glow"
          >
            {{ t.instantAjileyBanner }}
          </div>
          <div class="text-caption text-white">{{ mensajeAjileyInstantaneo }}</div>
        </div>

        <div class="column items-center">
          <div class="text-caption text-blue-2 q-mb-none tracking-wider">
            {{ t.opponentAi }} — {{ t.cardsLabel }}: {{ maoAI.length }}
          </div>
          <div class="row q-gutter-xs justify-center">
            <div
              v-for="(carta, idx) in maoAI"
              :key="'ai-' + idx"
              :class="
                faseJogo === 'SHOWDOWN' || faseJogo === 'FIN_PARTIDA' || temAjileyInstantaneo
                  ? 'player-card-compact flex flex-center'
                  : 'table-card-back-compact flex flex-center'
              "
            >
              <img
                v-if="faseJogo === 'SHOWDOWN' || faseJogo === 'FIN_PARTIDA' || temAjileyInstantaneo"
                :src="cartasAtlasSrc"
                class="atlas-img"
                :style="getSpriteStyle(carta)"
              />
              <span v-else class="text-subtitle1 text-amber-4">🂠</span>
            </div>
          </div>
        </div>

        <div class="row justify-center items-center w-full q-py-xs">
          <div
            v-if="faseJogo === 'SHOWDOWN'"
            class="column items-center q-pa-xs results-table-banner"
            :class="{ 'win-hand-box': vitoriaMaoAtual }"
          >
            <div class="text-subtitle2 text-amber-4 text-weight-bold">
              {{ t.handResultTitle }} {{ maoAtual }}
            </div>
            <div class="text-caption text-center text-white q-my-xs whitespace-pre-line">
              {{ mensagemResultado }}
            </div>
            <q-btn
              color="amber-7"
              text-color="dark"
              icon="navigate_next"
              :disable="isPausedByGamealia"
              :label="maoAtual === 3 && totalHumano === totalIA ? t.playTiebreakerHand : t.nextHand"
              @click="iniciarProximaMano"
              class="text-weight-bold q-px-sm"
              size="sm"
              dense
              unelevated
            />
          </div>

          <div
            v-else-if="faseJogo === 'FIN_PARTIDA'"
            class="column items-center q-pa-xs results-table-banner"
            :class="totalHumano > totalIA ? 'win-glory-box' : 'win-glow-box'"
          >
            <div class="text-subtitle2 text-amber-4 text-weight-bold">
              {{ t.matchFinishedTitle }}
            </div>
            <div class="text-caption text-center text-white q-my-xs whitespace-pre-line">
              {{ mensagemResultadoFinal }}
            </div>
            <q-btn
              color="positive"
              icon="replay"
              :disable="isPausedByGamealia"
              :label="t.playNewMatch"
              @click="reiniciarPartidaCompleta"
              class="text-weight-bold q-px-sm"
              size="sm"
              dense
              unelevated
            />
          </div>

          <template v-else>
            <div class="row items-center justify-center q-gutter-md w-full">
              <div class="row items-center q-gutter-xs">
                <span class="text-caption text-amber-3 text-weight-bold">{{ t.phaseLabel }}:</span>
                <q-badge
                  style="border-radius: 6px"
                  color="orange-8"
                  class="text-caption q-px-sm q-py-xs"
                >
                  {{ faseAtualTexto }}
                </q-badge>
              </div>

              <div
                v-if="
                  (faseJogo === 'APUESTA_1' ||
                    faseJogo === 'APUESTA_2' ||
                    faseJogo === 'APUESTA_3') &&
                  !turnoAguardandoIA &&
                  !isPausedByGamealia
                "
                class="row q-gutter-xs items-center justify-center action-buttons-group"
              >
                <q-btn
                  style="border-radius: 6px"
                  color="positive"
                  :label="t.betCall10"
                  @click="apostar(10)"
                  size="sm"
                  unelevated
                />
                <q-btn
                  style="border-radius: 6px"
                  color="amber-8"
                  text-color="dark"
                  :label="t.doubleBet20"
                  @click="duplicarApuesta"
                  size="sm"
                  unelevated
                />
                <q-btn
                  style="border-radius: 6px"
                  color="negative"
                  :label="t.foldPass"
                  @click="passarRodada"
                  size="sm"
                  unelevated
                />
              </div>

              <div v-if="turnoAguardandoIA" class="text-caption text-amber-4">
                {{ t.aiThinking }}
              </div>

              <div
                v-if="faseJogo === 'DESCARTE' && !turnoAguardandoIA && !isPausedByGamealia"
                class="row q-gutter-xs items-center"
              >
                <span class="text-caption text-yellow-2">{{ t.selectCardsPrompt }}</span>
                <q-btn
                  color="amber-7"
                  text-color="dark"
                  :label="t.confirmDiscard"
                  @click="executarDescarte"
                  class="text-weight-bold"
                  dense
                  size="sm"
                  unelevated
                />
              </div>
            </div>
          </template>
        </div>

        <div class="column items-center">
          <div class="text-caption text-blue-2 q-mb-none tracking-wider">
            {{ t.yourHand }}
            <span v-if="faseJogo === 'DESCARTE' && !turnoAguardandoIA && !isPausedByGamealia">
              ({{ t.clickToSwap }})
            </span>
          </div>
          <div class="row q-gutter-xs justify-center player-cards-container">
            <div
              v-for="(carta, index) in maoHumano"
              :key="'humano-' + index"
              class="player-card-compact flex flex-center"
              :class="{
                'selected-card': cartasSelecionadasDescarte.includes(index),
                'disabled-card': faseJogo !== 'DESCARTE' || turnoAguardandoIA || isPausedByGamealia,
              }"
              @click="toggleSelecionarCarta(index)"
            >
              <img :src="cartasAtlasSrc" class="atlas-img" :style="getSpriteStyle(carta)" />
            </div>
          </div>
        </div>
      </div>

      <q-dialog v-model="mostrarRegras">
        <q-card
          class="bg-dark text-white q-pa-md dialog-effect"
          style="max-width: 450px; width: 90vw"
        >
          <q-card-section>
            <div class="text-subtitle1 text-amber-4 text-weight-bold q-mb-sm">
              {{ t.rulesTitle }}
            </div>
            <div class="text-grey-3 text-caption column q-gutter-xs">
              <div v-for="(linha, i) in regrasLinhas" :key="i">
                {{ linha }}
              </div>
            </div>
          </q-card-section>
          <q-card-actions align="right">
            <q-btn
              style="border-radius: 6px"
              color="amber-5"
              text-color="dark"
              :label="t.gotIt"
              v-close-popup
              dense
              size="sm"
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

    confetti({
      particleCount,
      angle: 60,
      spread: 75,
      origin: { x: 0, y: 0.7 },
      colors: ['#ffd700', '#ff4500', '#00ffcc', '#ffffff', '#ff69b4'],
    });
    confetti({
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
  background: radial-gradient(circle at center, #0e2a6b 0%, #061336 100%);
  min-height: 100vh;
  width: 100%;
}

.game-container {
  background: rgba(15, 35, 95, 0.85);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 16px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.6);
  width: 95vw !important;
  margin: 0 auto;
}

.status-banner {
  width: 100%;
  background: rgba(0, 0, 0, 0.35);
  border-left: 3px solid #ffb300;
  border-radius: 0 6px 6px 0;
  font-weight: 400;
  font-size: 12px;
}

.game-table-felt {
  width: 100%;
  background: radial-gradient(circle, #105c47 0%, #063024 100%);
  border: 3px solid rgba(212, 175, 55, 0.35);
  border-radius: 14px;
  box-shadow:
    inset 0 4px 15px rgba(0, 0, 0, 0.8),
    0 6px 18px rgba(0, 0, 0, 0.4);
}

.score-grid-box {
  position: absolute;
  top: 10px;
  left: 10px;
  background: rgba(0, 0, 0, 0.75);
  border: 1px solid rgba(212, 175, 55, 0.5);
  border-radius: 6px;
  padding: 4px 6px;
  z-index: 10;
}

.table-pot-display-top {
  position: absolute;
  top: 10px;
  right: 10px;
  background: rgba(0, 0, 0, 0.75);
  border: 1px solid rgba(255, 193, 7, 0.6);
  border-radius: 6px;
  z-index: 10;
}

.ajiley-alert-box {
  background: rgba(255, 193, 7, 0.2);
  border: 2px solid #ffd700;
  border-radius: 10px;
  width: 100%;
  max-width: 450px;
  animation: ajileyPulse 1s infinite alternate;
}

@keyframes ajileyPulse {
  0% {
    box-shadow: 0 0 10px rgba(255, 215, 0, 0.4);
  }
  100% {
    box-shadow: 0 0 25px rgba(255, 215, 0, 0.8);
  }
}

.table-card-back-compact {
  width: 58px;
  height: 78px;
  background: linear-gradient(135deg, #1565c0 0%, #0d47a1 100%);
  border-radius: 8px;
  border: 2px solid rgba(255, 255, 255, 0.3);
  box-shadow: 0 3px 8px rgba(0, 0, 0, 0.4);
}

.player-card-compact {
  position: relative;
  width: 64px;
  height: 86px;
  background-color: #ffffff;
  border-radius: 8px;
  cursor: pointer;
  overflow: hidden;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.5);
  border: 2px solid transparent;
  transition:
    transform 0.2s ease,
    border-color 0.2s ease;
}

.player-card-compact:hover:not(.disabled-card) {
  transform: translateY(-6px) scale(1.02);
}

.selected-card {
  border-color: #ffc107 !important;
  transform: translateY(-8px);
  box-shadow: 0 0 10px rgba(255, 193, 7, 0.8);
}

.disabled-card {
  cursor: default;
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

.game-chip {
  background: rgba(0, 0, 0, 0.4) !important;
  color: #fff !important;
  border: 1px solid rgba(255, 255, 255, 0.15);
  font-weight: 400;
  font-size: 11px;
}

.action-btn {
  width: 105px;
  font-size: 10px;
  border-radius: 6px;
}

.results-table-banner {
  background: rgba(0, 0, 0, 0.92);
  border: 2px solid rgba(212, 175, 55, 0.8);
  border-radius: 12px;
  width: 100%;
  max-width: 400px;
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.9);
}

.win-hand-box {
  animation: winGlowPulse 1.3s infinite alternate;
  border-color: #ffd700 !important;
}

.win-glow-box {
  animation: winGlowPulse 1.5s infinite alternate;
}

.win-glory-box {
  animation: winGloryPulse 1.2s infinite alternate;
  background: radial-gradient(circle, rgba(20, 60, 40, 0.95) 0%, rgba(5, 20, 15, 0.95) 100%);
  border: 3px solid #00ffcc !important;
}

@keyframes winGloryPulse {
  0% {
    box-shadow:
      0 0 20px rgba(0, 255, 204, 0.6),
      inset 0 0 15px rgba(0, 255, 204, 0.3);
    border-color: rgba(0, 255, 204, 0.8);
  }
  100% {
    box-shadow:
      0 0 45px rgba(0, 255, 204, 1),
      inset 0 0 25px rgba(0, 255, 204, 0.7);
    border-color: #00ffcc;
  }
}

@keyframes winGlowPulse {
  0% {
    box-shadow:
      0 0 15px rgba(255, 215, 0, 0.6),
      inset 0 0 10px rgba(255, 215, 0, 0.3);
    border-color: rgba(255, 215, 0, 0.8);
  }
  100% {
    box-shadow:
      0 0 35px rgba(255, 215, 0, 0.9),
      inset 0 0 20px rgba(255, 215, 0, 0.6);
    border-color: #ffd700;
  }
}

.score-table {
  font-size: 10px;
  border-collapse: collapse;
  color: #fff;
}

.score-table th,
.score-table td {
  padding: 1px 4px;
  text-align: center;
  border: 1px solid rgba(255, 255, 255, 0.15);
}

.dialog-effect {
  background: rgba(13, 27, 75, 0.95) !important;
  backdrop-filter: blur(12px);
  border-radius: 14px;
  border: 1px solid rgba(255, 255, 255, 0.15);
}

@media (max-width: 599px) {
  .game-container {
    padding: 8px !important;
    padding-top: 45px !important;
  }

  .score-grid-box {
    top: 6px;
    left: 6px;
    transform: scale(0.9);
    transform-origin: top left;
  }

  .table-pot-display-top {
    top: 6px;
    right: 6px;
    transform: scale(0.9);
    transform-origin: top right;
  }

  .top-header-section {
    margin-top: 15px;
  }

  .player-card-compact {
    width: 54px;
    height: 74px;
  }

  .table-card-back-compact {
    width: 48px;
    height: 64px;
  }

  .action-buttons-group {
    gap: 4px;
  }

  .action-buttons-group .q-btn {
    font-size: 9px !important;
    padding: 4px 8px !important;
  }
}
</style>
