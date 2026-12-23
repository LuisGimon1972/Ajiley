<template>
  <q-layout view="lHh Lpr lFf" :class="{ 'game-layout': isGameRoute }">
    <q-header v-if="!isGameRoute" elevated dense class="bg-primary text-white">
      <q-toolbar>
        <q-toolbar-title class="text-subtitle1 text-weight-bold">
          AjiLey Game Master
        </q-toolbar-title>
        <div class="text-caption">Dev. Luis Manuel Gimón</div>
      </q-toolbar>
    </q-header>

    <q-page-container :class="{ 'game-page-container': isGameRoute }">
      <router-view />
    </q-page-container>
  </q-layout>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useRoute } from 'vue-router';

const route = useRoute();

const isGameRoute = computed(() => {
  if (route.meta?.isGame === true || route.meta?.hideHeader === true) return true;
  const path = route.path.toLowerCase();
  return path.includes('ajiley') || path.includes('game');
});
</script>

<style scoped>
.game-layout,
.game-page-container {
  height: 100dvh;
  max-height: 100dvh;
  overflow: hidden;
  box-sizing: border-box;
}
</style>
