export const AJILEY_LOCALES = ['es', 'pt', 'en', 'de'] as const;
export type AjileyLocale = (typeof AJILEY_LOCALES)[number];
export type AjileySuitKey = 'copa' | 'oro' | 'ouro' | 'espada' | 'basto';
export type CanonicalSuitKey = Exclude<AjileySuitKey, 'ouro'>;

const SUIT_LABELS: Record<AjileyLocale, Record<CanonicalSuitKey, string>> = {
  es: {
    copa: 'Copas',
    oro: 'Oros',
    espada: 'Espadas',
    basto: 'Bastos',
  },
  pt: {
    copa: 'Copas',
    oro: 'Ouros',
    espada: 'Espadas',
    basto: 'Paus',
  },
  en: {
    copa: 'Cups',
    oro: 'Coins',
    espada: 'Swords',
    basto: 'Clubs',
  },
  de: {
    copa: 'Kelche',
    oro: 'Münzen',
    espada: 'Schwerter',
    basto: 'Stäbe',
  },
};

const CANONICAL_SUITS: ReadonlySet<CanonicalSuitKey> = new Set(['copa', 'oro', 'espada', 'basto']);

function resolveLocale(locale?: string | null): AjileyLocale {
  if (!locale) return 'es';
  const normalized = locale.toLowerCase().trim() as AjileyLocale;
  return AJILEY_LOCALES.includes(normalized) ? normalized : 'es';
}

export function toCanonicalSuit(suit?: string | null): CanonicalSuitKey | null {
  if (!suit) return null;
  const normalized = suit.toLowerCase().trim();
  const key = (normalized === 'ouro' ? 'oro' : normalized) as CanonicalSuitKey;
  return CANONICAL_SUITS.has(key) ? key : null;
}

export function formatSuit(suit?: string | null, locale: AjileyLocale = 'es'): string {
  const safeSuit = suit ?? '';
  const key = toCanonicalSuit(safeSuit);
  if (!key) return safeSuit;
  const safeLocale = resolveLocale(locale);
  return SUIT_LABELS[safeLocale]?.[key] ?? safeSuit;
}

export interface AjileyLocaleCopy {
  gameTitle: string;
  gridPlayer: string;
  gridTotal: string;
  you: string;
  ai: string;
  pot: string;
  chipsUnit: string;
  hand: string;
  tiebreaker: string;
  yourChips: string;
  aiChips: string;
  newGame: string;
  rules: string;
  mute: string;
  unmute: string;
  exit: string;
  waitingPhase: string;
  phaseBet1: string;
  phaseBet2: string;
  phaseDiscard: string;
  phaseBet3: string;
  phaseShowdown: string;
  initialPrompt: string;
  instantAjileyBanner: string;
  opponentAi: string;
  cardsLabel: string;
  handResultTitle: string;
  playTiebreakerHand: string;
  nextHand: string;
  matchFinishedTitle: string;
  playNewMatch: string;
  phaseLabel: string;
  betCall10: string;
  doubleBet20: string;
  foldPass: string;
  aiThinking: string;
  selectCardsPrompt: string;
  confirmDiscard: string;
  yourHand: string;
  clickToSwap: string;
  rulesTitle: string;
  rulesBody: string;
  gotIt: string;
  handStartedStatus: (hand: number, phaseText: string) => string;
  bothAjileyBanner: string;
  bothAjileyResult: (pts: number, suit: string) => string;
  playerAjileyBanner: (hand: number) => string;
  playerAjileyResult: (suit: string) => string;
  aiAjileyBanner: (suit: string) => string;
  aiAjileyResult: (suit: string) => string;
  aiFoldedStatus: string;
  aiFoldedResult: string;
  aiAcceptedDealStatus: string;
  aiFoldedDoubleStatus: string;
  aiFoldedDoubleResult: string;
  aiAcceptedDoubleStatus: string;
  playerFoldedStatus: string;
  playerFoldedResult: string;
  handScoreLine: (label: string, pts: number, suit: string) => string;
  youWonHand: (hand: number) => string;
  aiWonHand: (hand: number) => string;
  tiebreakerTriggeredStatus: string;
  handFinishedStatus: (hand: number) => string;
  matchSummaryHeader: (
    totalTitle: string,
    youLabel: string,
    youPts: number,
    aiLabel: string,
    aiPts: number,
  ) => string;
  epicWinText: (pot: number, unit: string) => string;
  aiWinMatchText: (pot: number, unit: string) => string;
  tieMatchText: (pot: number, unit: string) => string;
  matchFinishedStatus: string;
}

export const AJILEY_LOCALE_COPY: Record<AjileyLocale, AjileyLocaleCopy> = {
  es: {
    gameTitle: 'Ajiley Game Master (Poker 51)',
    gridPlayer: 'Jug.',
    gridTotal: 'TOT',
    you: 'Tú',
    ai: 'IA',
    pot: 'Pozo',
    chipsUnit: 'Fichas',
    hand: 'Mano',
    tiebreaker: 'Desempate',
    yourChips: 'Tus Fichas',
    aiChips: 'Fichas IA',
    newGame: 'Nueva Partida',
    rules: 'Reglas',
    mute: 'Silenciar',
    unmute: 'Activar sonido',
    exit: 'Salir',
    waitingPhase: 'Esperando',
    phaseBet1: '1.ª Ronda de Apuestas (10 fichas)',
    phaseBet2: '2.ª Ronda de Apuestas (10 fichas)',
    phaseDiscard: 'Fase de Descarte (Cambio)',
    phaseBet3: '3.ª Ronda de Apuestas (10 fichas)',
    phaseShowdown: 'Conteo Final',
    initialPrompt: 'Haz clic en "Nueva Partida" para comenzar El Ajiley.',
    instantAjileyBanner: '⭐ ¡¡¡ AJILEY 51 EXACTOS !!! ⭐',
    opponentAi: 'Oponente (IA)',
    cardsLabel: 'Cartas',
    handResultTitle: '🏆 Resultado de la Mano',
    playTiebreakerHand: 'Jugar Mano de Desempate',
    nextHand: 'Siguiente Mano',
    matchFinishedTitle: '👑 ¡Partida Finalizada!',
    playNewMatch: 'Jugar Nueva Partida',
    phaseLabel: 'Fase',
    betCall10: 'Apostar / Igualar (10)',
    doubleBet20: 'Duplicar Apuesta (20)',
    foldPass: 'Pasar',
    aiThinking: '🤖 La IA está pensando su jugada...',
    selectCardsPrompt: 'Selecciona cartas:',
    confirmDiscard: 'Confirmar Descarte',
    yourHand: 'Tu Mano',
    clickToSwap: 'Haz clic para cambiar',
    rulesTitle: 'Reglas del Ajiley (51)',
    rulesBody: `• Objetivo: Sumar la mayor puntuación posible con cartas del mismo palo.
• Comodín: El 7 de oros actúa como comodín sumando 10 puntos al mejor palo.
• Ajiley Automático: Si un jugador consigue exactamente 51 puntos, canta ¡Ajiley! y gana la mano de forma instantánea con efectos especiales.
• Duplicar Apuesta: Puedes arriesgar el doble (20 fichas por jugador) durante las rondas de apuestas para aumentar la tensión y las ganancias.
• Fase de Descarte: Tras recibir las cartas, puedes seleccionar las cartas que no te sirvan y cambiarlas por nuevas del mazo para mejorar tu jugada.
• Rendición (Pasar): Si consideras que tu mano es muy débil durante las rondas de apuestas, puedes retirarte de la mano para evitar perder más fichas en el pozo.
• Apuestas y Pozo Acumulativo: Las fichas apostadas van directamente al pozo central y se acumulan mano a mano sin regresar a los jugadores. El ganador absoluto de la partida se lleva todo el pozo acumulado.`,
    gotIt: 'Entendido',
    handStartedStatus: (hand, phaseText) => `Mano ${hand} — ${phaseText}.`,
    bothAjileyBanner: '¡Ambos consiguieron 51 puntos exactos (Doble Ajiley)!',
    bothAjileyResult: (pts, suit) =>
      `⭐ ¡Ajiley para ambos! (${pts} pts — ${formatSuit(suit, 'es')})`,
    playerAjileyBanner: (hand) => `¡Ajiley con 51 puntos exactos en la mano ${hand}!`,
    playerAjileyResult: (suit) => `🎉 ¡AJILEY! 51 puntos exactos (${formatSuit(suit, 'es')}).`,
    aiAjileyBanner: (suit) => `¡La IA consiguió 51 puntos exactos (${formatSuit(suit, 'es')})!`,
    aiAjileyResult: (suit) => `🤖 ¡AJILEY de la IA! 51 puntos exactos (${formatSuit(suit, 'es')}).`,
    aiFoldedStatus: '🤖 La IA decidió retirarse de la mano.',
    aiFoldedResult: '🎉 ¡La IA se retiró de la mano!',
    aiAcceptedDealStatus: '🤖 La IA aceptó. Recibiendo 3 cartas adicionales...',
    aiFoldedDoubleStatus: '🤖 La IA decidió retirarse tras la apuesta doble.',
    aiFoldedDoubleResult: '🎉 ¡La IA se retiró tras tu apuesta doble!',
    aiAcceptedDoubleStatus: '🤖 La IA aceptó el desafío doble. Recibiendo cartas...',
    playerFoldedStatus: 'Te retiraste de la mano.',
    playerFoldedResult: '🤖 Te retiraste de la mano.',
    handScoreLine: (label, pts, suit) => `${label}: ${pts} pts (${formatSuit(suit, 'es')})`,
    youWonHand: (hand) => `🎉 ¡Ganaste la mano ${hand}!`,
    aiWonHand: (hand) => `🤖 La IA ganó la mano ${hand}.`,
    tiebreakerTriggeredStatus:
      '¡Empate exacto de puntos en la tabla! Se jugará una mano adicional de desempate.',
    handFinishedStatus: (hand) => `Mano ${hand} finalizada.`,
    matchSummaryHeader: (totalTitle, youLabel, youPts, aiLabel, aiPts) =>
      `${totalTitle} — ${youLabel}: ${youPts} pts | ${aiLabel}: ${aiPts} pts`,
    epicWinText: (pot, unit) => `👑 ¡TRIUNFO ÉPICO! (${pot} ${unit})`,
    aiWinMatchText: (pot, unit) => `🤖 La IA ganó la partida (${pot} ${unit}).`,
    tieMatchText: (pot, unit) => `🤝 ¡Empate! (${pot} ${unit})`,
    matchFinishedStatus: 'Partida finalizada.',
  },
  pt: {
    gameTitle: 'Ajiley Game Master (Poker 51)',
    gridPlayer: 'Jog.',
    gridTotal: 'TOT',
    you: 'Você',
    ai: 'IA',
    pot: 'Pote',
    chipsUnit: 'Fichas',
    hand: 'Mão',
    tiebreaker: 'Desempate',
    yourChips: 'Suas Fichas',
    aiChips: 'Fichas IA',
    newGame: 'Nova Partida',
    rules: 'Regras',
    mute: 'Silenciar',
    unmute: 'Ativar som',
    exit: 'Sair',
    waitingPhase: 'Aguardando',
    phaseBet1: '1.ª Rodada de Apostas (10 fichas)',
    phaseBet2: '2.ª Rodada de Apostas (10 fichas)',
    phaseDiscard: 'Fase de Descarte (Troca)',
    phaseBet3: '3.ª Rodada de Apostas (10 fichas)',
    phaseShowdown: 'Contagem Final',
    initialPrompt: 'Clique em "Nova Partida" para começar O Ajiley.',
    instantAjileyBanner: '⭐ AJILEY 51 EXATOS! ⭐',
    opponentAi: 'Oponente (IA)',
    cardsLabel: 'Cartas',
    handResultTitle: '🏆 Resultado da Mão',
    playTiebreakerHand: 'Jogar Mão de Desempate',
    nextHand: 'Próxima Mão',
    matchFinishedTitle: '👑 Partida Finalizada!',
    playNewMatch: 'Jogar Nova Partida',
    phaseLabel: 'Fase',
    betCall10: 'Apostar / Igualar (10)',
    doubleBet20: 'Dobrar Aposta (20)',
    foldPass: 'Passar',
    aiThinking: '🤖 A IA está pensando na jogada...',
    selectCardsPrompt: 'Selecione cartas:',
    confirmDiscard: 'Confirmar Descarte',
    yourHand: 'Sua Mão',
    clickToSwap: 'Clique para trocar',
    rulesTitle: 'Regras do Ajiley (51)',
    rulesBody: `• Objetivo: Somar a maior pontuação possível com cartas do mesmo naipe.
• Coringa: O 7 de ouros atua como coringa somando 10 pontos ao melhor naipe.
• Ajiley Automático: Se um jogador fizer exatamente 51 pontos, canta Ajiley e vence a mão instantaneamente com efeitos especiais.
• Dobrar Aposta: Você pode arriscar o dobro (20 fichas por jogador) nas rodadas de apostas.
• Fase de Descarte: Selecione as cartas que quiser trocar por novas do baralho.
• Desistir (Passar): Se a mão estiver fraca, você pode passar para evitar perder mais fichas no pote.
• Pote Acumulativo: As fichas vão para o pote central e o vencedor geral leva o pote acumulado.`,
    gotIt: 'Entendi',
    handStartedStatus: (hand, phaseText) => `Mão ${hand} — ${phaseText}.`,
    bothAjileyBanner: 'Ambos fizeram 51 pontos exatos (Ajiley Duplo)!',
    bothAjileyResult: (pts, suit) =>
      `⭐ Ajiley para ambos! (${pts} pts — ${formatSuit(suit, 'pt')})`,
    playerAjileyBanner: (hand) => `Ajiley com 51 pontos exatos na mão ${hand}!`,
    playerAjileyResult: (suit) => `🎉 AJILEY! 51 pontos exatos (${formatSuit(suit, 'pt')}).`,
    aiAjileyBanner: (suit) => `A IA fez 51 pontos exatos (${formatSuit(suit, 'pt')})!`,
    aiAjileyResult: (suit) => `🤖 AJILEY da IA! 51 pontos exatos (${formatSuit(suit, 'pt')}).`,
    aiFoldedStatus: '🤖 A IA decidiu desistir da mão.',
    aiFoldedResult: '🎉 A IA desistiu da mão!',
    aiAcceptedDealStatus: '🤖 A IA aceitou. Recebendo mais 3 cartas...',
    aiFoldedDoubleStatus: '🤖 A IA decidiu desistir após a aposta dobrada.',
    aiFoldedDoubleResult: '🎉 A IA desistiu após sua aposta dobrada!',
    aiAcceptedDoubleStatus: '🤖 A IA aceitou a aposta dobrada. Recebendo cartas...',
    playerFoldedStatus: 'Você desistiu da mão.',
    playerFoldedResult: '🤖 Você desistiu da mão.',
    handScoreLine: (label, pts, suit) => `${label}: ${pts} pts (${formatSuit(suit, 'pt')})`,
    youWonHand: (hand) => `🎉 Você venceu a mão ${hand}!`,
    aiWonHand: (hand) => `🤖 A IA venceu a mão ${hand}.`,
    tiebreakerTriggeredStatus:
      'Empate exato de pontos na grade! Haverá uma mão extra de desempate.',
    handFinishedStatus: (hand) => `Mão ${hand} encerrada.`,
    matchSummaryHeader: (totalTitle, youLabel, youPts, aiLabel, aiPts) =>
      `${totalTitle} — ${youLabel}: ${youPts} pts | ${aiLabel}: ${aiPts} pts`,
    epicWinText: (pot, unit) => `👑 VITÓRIA ÉPICA! (${pot} ${unit})`,
    aiWinMatchText: (pot, unit) => `🤖 A IA venceu a partida (${pot} ${unit}).`,
    tieMatchText: (pot, unit) => `🤝 Empate! (${pot} ${unit})`,
    matchFinishedStatus: 'Partida encerrada.',
  },
  en: {
    gameTitle: 'Ajiley Game Master (Poker 51)',
    gridPlayer: 'Plr.',
    gridTotal: 'TOT',
    you: 'You',
    ai: 'AI',
    pot: 'Pot',
    chipsUnit: 'Chips',
    hand: 'Hand',
    tiebreaker: 'Tiebreaker',
    yourChips: 'Your Chips',
    aiChips: 'AI Chips',
    newGame: 'New Match',
    rules: 'Rules',
    mute: 'Mute',
    unmute: 'Unmute',
    exit: 'Exit',
    waitingPhase: 'Waiting',
    phaseBet1: '1st Betting Round (10 chips)',
    phaseBet2: '2nd Betting Round (10 chips)',
    phaseDiscard: 'Discard Phase (Swap)',
    phaseBet3: '3rd Betting Round (10 chips)',
    phaseShowdown: 'Final Count',
    initialPrompt: 'Click "New Match" to start Ajiley.',
    instantAjileyBanner: '⭐ EXACT 51 AJILEY! ⭐',
    opponentAi: 'Opponent (AI)',
    cardsLabel: 'Cards',
    handResultTitle: '🏆 Hand Result',
    playTiebreakerHand: 'Play Tiebreaker Hand',
    nextHand: 'Next Hand',
    matchFinishedTitle: '👑 Match Over!',
    playNewMatch: 'Play New Match',
    phaseLabel: 'Phase',
    betCall10: 'Bet / Call (10)',
    doubleBet20: 'Double Bet (20)',
    foldPass: 'Fold / Pass',
    aiThinking: '🤖 AI is thinking about its move...',
    selectCardsPrompt: 'Select cards:',
    confirmDiscard: 'Confirm Discard',
    yourHand: 'Your Hand',
    clickToSwap: 'Click to swap',
    rulesTitle: 'Ajiley (51) Rules',
    rulesBody: `• Goal: Score as high as possible with cards of the same suit.
• Wildcard: The 7 of coins/gold acts as a wildcard adding 10 points to the best suit.
• Instant Ajiley: Reaching exactly 51 points wins the hand immediately.
• Double Bet: Risk double (20 chips per player) during betting rounds.
• Discard Phase: Select cards to swap for new ones from the deck.
• Pass / Fold: Fold when your hand is weak to avoid losing more chips to the pot.
• Accumulated Pot: Bets go to the central pot and the overall winner claims it.`,
    gotIt: 'Got it',
    handStartedStatus: (hand, phaseText) => `Hand ${hand} — ${phaseText}.`,
    bothAjileyBanner: 'Both hit an exact 51 (Double Ajiley)!',
    bothAjileyResult: (pts, suit) => `⭐ Double Ajiley! (${pts} pts — ${formatSuit(suit, 'en')})`,
    playerAjileyBanner: (hand) => `Exact 51 Ajiley on hand ${hand}!`,
    playerAjileyResult: (suit) => `🎉 AJILEY! Exact 51 points (${formatSuit(suit, 'en')}).`,
    aiAjileyBanner: (suit) => `AI hit an exact 51 (${formatSuit(suit, 'en')})!`,
    aiAjileyResult: (suit) => `🤖 AI AJILEY! Exact 51 points (${formatSuit(suit, 'en')}).`,
    aiFoldedStatus: '🤖 AI folded the hand.',
    aiFoldedResult: '🎉 AI folded the hand!',
    aiAcceptedDealStatus: '🤖 AI called. Dealing 3 more cards...',
    aiFoldedDoubleStatus: '🤖 AI folded after your double bet.',
    aiFoldedDoubleResult: '🎉 AI folded after your double bet!',
    aiAcceptedDoubleStatus: '🤖 AI called the double bet. Dealing cards...',
    playerFoldedStatus: 'You folded the hand.',
    playerFoldedResult: '🤖 You folded the hand.',
    handScoreLine: (label, pts, suit) => `${label}: ${pts} pts (${formatSuit(suit, 'en')})`,
    youWonHand: (hand) => `🎉 You won hand ${hand}!`,
    aiWonHand: (hand) => `🤖 AI won hand ${hand}.`,
    tiebreakerTriggeredStatus: 'Exact points tie on the grid! Playing a tiebreaker hand.',
    handFinishedStatus: (hand) => `Hand ${hand} finished.`,
    matchSummaryHeader: (totalTitle, youLabel, youPts, aiLabel, aiPts) =>
      `${totalTitle} — ${youLabel}: ${youPts} pts | ${aiLabel}: ${aiPts} pts`,
    epicWinText: (pot, unit) => `👑 EPIC VICTORY! (${pot} ${unit})`,
    aiWinMatchText: (pot, unit) => `🤖 AI won the match (${pot} ${unit}).`,
    tieMatchText: (pot, unit) => `🤝 Tie game! (${pot} ${unit})`,
    matchFinishedStatus: 'Match finished.',
  },
  de: {
    gameTitle: 'Ajiley Game Master (Poker 51)',
    gridPlayer: 'Sp.',
    gridTotal: 'GES',
    you: 'Du',
    ai: 'KI',
    pot: 'Pot',
    chipsUnit: 'Chips',
    hand: 'Runde',
    tiebreaker: 'Stichrunde',
    yourChips: 'Deine Chips',
    aiChips: 'KI-Chips',
    newGame: 'Neues Spiel',
    rules: 'Regeln',
    mute: 'Stumm',
    unmute: 'Ton an',
    exit: 'Beenden',
    waitingPhase: 'Warten',
    phaseBet1: '1. Einsatzrunde (10 Chips)',
    phaseBet2: '2. Einsatzrunde (10 Chips)',
    phaseDiscard: 'Abwurfphase (Tausch)',
    phaseBet3: '3. Einsatzrunde (10 Chips)',
    phaseShowdown: 'Endwertung',
    initialPrompt: 'Klicke auf "Neues Spiel", um Ajiley zu starten.',
    instantAjileyBanner: '⭐ EXAKTES 51 AJILEY! ⭐',
    opponentAi: 'Gegner (KI)',
    cardsLabel: 'Karten',
    handResultTitle: '🏆 Ergebnis Runde',
    playTiebreakerHand: 'Stichrunde spielen',
    nextHand: 'Nächste Runde',
    matchFinishedTitle: '👑 Spiel beendet!',
    playNewMatch: 'Neues Spiel starten',
    phaseLabel: 'Phase',
    betCall10: 'Setzen / Mitgehen (10)',
    doubleBet20: 'Einsatz verdoppeln (20)',
    foldPass: 'Passen',
    aiThinking: '🤖 Die KI überlegt ihren Zug...',
    selectCardsPrompt: 'Karten wählen:',
    confirmDiscard: 'Abwurf bestätigen',
    yourHand: 'Deine Hand',
    clickToSwap: 'Klicken zum Tauschen',
    rulesTitle: 'Ajiley-(51)-Regeln',
    rulesBody: `• Ziel: Möglichst viele Punkte mit Karten derselben Farbe erzielen.
• Joker: Die 7 in Münzen/Gold zählt als Joker und addiert 10 Punkte auf die beste Farbe.
• Sofort-Ajiley: Exakt 51 Punkte gewinnen die Runde sofort.
• Einsatz verdoppeln: Setze doppelt (20 Chips pro Spieler) in den Einsatzrunden.
• Abwurfphase: Wähle Karten zum Tauschen aus dem Stapel.
• Passen: Bei schwacher Hand aussteigen, um den Pot nicht weiter zu füttern.
• Pot: Einsätze wandern in den Pot und gehen an den Gesamtsieger.`,
    gotIt: 'Verstanden',
    handStartedStatus: (hand, phaseText) => `Runde ${hand} — ${phaseText}.`,
    bothAjileyBanner: 'Beide mit exakt 51 Punkten (Doppel-Ajiley)!',
    bothAjileyResult: (pts, suit) => `⭐ Doppel-Ajiley! (${pts} Pkt — ${formatSuit(suit, 'de')})`,
    playerAjileyBanner: (hand) => `Exaktes 51-Ajiley in Runde ${hand}!`,
    playerAjileyResult: (suit) => `🎉 AJILEY! Exakt 51 Punkte (${formatSuit(suit, 'de')}).`,
    aiAjileyBanner: (suit) => `Die KI hat exakt 51 Punkte (${formatSuit(suit, 'de')})!`,
    aiAjileyResult: (suit) => `🤖 KI-AJILEY! Exakt 51 Punkte (${formatSuit(suit, 'de')}).`,
    aiFoldedStatus: '🤖 Die KI hat gepasst.',
    aiFoldedResult: '🎉 Die KI hat die Runde aufgegeben!',
    aiAcceptedDealStatus: '🤖 Die KI geht mit. 3 weitere Karten werden ausgeteilt...',
    aiFoldedDoubleStatus: '🤖 Die KI hat nach dem doppelten Einsatz gepasst.',
    aiFoldedDoubleResult: '🎉 Die KI hat nach deinem doppelten Einsatz gepasst!',
    aiAcceptedDoubleStatus: '🤖 Die KI nimmt den doppelten Einsatz an. Karten kommen...',
    playerFoldedStatus: 'Du hast die Runde aufgegeben.',
    playerFoldedResult: '🤖 Du hast die Runde aufgegeben.',
    handScoreLine: (label, pts, suit) => `${label}: ${pts} Pkt (${formatSuit(suit, 'de')})`,
    youWonHand: (hand) => `🎉 Du hast Runde ${hand} gewonnen!`,
    aiWonHand: (hand) => `🤖 Die KI hat Runde ${hand} gewonnen.`,
    tiebreakerTriggeredStatus: 'Exakter Gleichstand in der Tabelle! Eine Stichrunde folgt.',
    handFinishedStatus: (hand) => `Runde ${hand} beendet.`,
    matchSummaryHeader: (totalTitle, youLabel, youPts, aiLabel, aiPts) =>
      `${totalTitle} — ${youLabel}: ${youPts} Pkt | ${aiLabel}: ${aiPts} Pkt`,
    epicWinText: (pot, unit) => `👑 EPISCHER SIEG! (${pot} ${unit})`,
    aiWinMatchText: (pot, unit) => `🤖 Die KI hat das Spiel gewonnen (${pot} ${unit}).`,
    tieMatchText: (pot, unit) => `🤝 Unentschieden! (${pot} ${unit})`,
    matchFinishedStatus: 'Spiel beendet.',
  },
};
