<template>
  <div class="fullscreen error-not-found-bg text-white text-center q-pa-md flex flex-center">
    <div>
      <div class="error-code text-amber-4 text-weight-bold">404</div>

      <div class="text-h6 text-sm-h5 q-mt-md" style="opacity: 0.85">
        {{ copy.message }}
      </div>

      <q-btn
        class="q-mt-lg error-btn text-weight-bold"
        color="amber-6"
        text-color="dark"
        unelevated
        no-caps
        :label="copy.backLabel"
        @click="goHome"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useRouter } from 'vue-router';
import { type SupportedLocale, useGamealia } from '../composables/useGamealia';

defineOptions({
  name: 'ErrorNotFound',
});

const router = useRouter();
const gamealia = useGamealia();

const COPY: Record<SupportedLocale, { message: string; backLabel: string }> = {
  es: {
    message: 'Ups. No hay nada por aquí...',
    backLabel: 'Volver al inicio',
  },
  pt: {
    message: 'Ops. Nada por aqui...',
    backLabel: 'Voltar ao início',
  },
  en: {
    message: 'Oops. Nothing here...',
    backLabel: 'Go Home',
  },
  de: {
    message: 'Hoppla. Hier gibt es nichts...',
    backLabel: 'Zur Startseite',
  },
};

const copy = computed(() => COPY[gamealia.locale.value] ?? COPY.es);

function goHome(): void {
  void router.replace('/').catch(() => {
    // Ignora navegação redundante ou cancelada
  });
}
</script>

<style scoped>
.error-not-found-bg {
  background: radial-gradient(circle at center, #0e2a6b 0%, #061336 100%);
  overflow: hidden;
  -webkit-tap-highlight-color: transparent;
}

.error-code {
  font-size: clamp(4.5rem, 22vh, 14rem);
  line-height: 1;
}

.error-btn {
  min-height: 44px;
  padding: 0 24px;
  touch-action: manipulation;
}
</style>
