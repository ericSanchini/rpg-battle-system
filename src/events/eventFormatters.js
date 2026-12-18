export const formatBattleLog = (battleLog) => {
  const formattedBattleLog = battleLog.map((log) => formatBattleEvent(log));
  return formattedBattleLog;
};

const formatAttackEvent = (event) => {
  if (event.isCritical) {
    return `CRITICAL HIT!!! ${event.attacker} hit ${event.target} with ${event.ability} for ${event.damage} ${event.target}'s health is now ${event.remainingHealth}`;
  }
  return `${event.attacker} hit ${event.target} with ${event.ability} for ${event.damage}. ${event.target}'s health is now ${event.remainingHealth}`;
};

const formatBattleEvent = (event) => {
  const eventValidation =
    typeof event === "object" && event !== null && !Array.isArray(event);
  if (typeof event === "string") {
    return event;
  }
  if (!eventValidation) {
    return "Invalid battle event.";
  }
  if (event.type === "attack") {
    const formattedAttackEvent = formatAttackEvent(event);
    return formattedAttackEvent;
  }
  if (event.type === "heal") {
    const formattedHealEvent = formatHealingEvent(event);
    return formattedHealEvent;
  }
  if (event.type === "revive") {
    const formattedReviveEvent = formatReviveEvent(event);
    return formattedReviveEvent;
  }

  if (event.type === "poison") {
    const formattedPoisonEvent = formatPoisonEvent(event);
    return formattedPoisonEvent;
  }
  if (event.type === "regeneration") {
    const formattedRegenerationEvent = formatRegenerationEvent(event);
    return formattedRegenerationEvent;
  }
  if (event.type === "skippedTurn") {
    const formattedSkippedTurnEvent = formatSkippedTurnEvent(event);
    return formattedSkippedTurnEvent;
  }
  if (event.type === "manaRecovery") {
    const formattedManaRecoveryEvent = formatManaRecoveryEvent(event);
    return formattedManaRecoveryEvent;
  }
  if (event.type === "roundStart") {
    const formattedRoundStartEvent = formatRoundStartEvent(event);
    return formattedRoundStartEvent;
  }
  if (event.type === "battleEnd") {
    const formattedBattleEndEvent = formatBattleEndEvent(event);
    return formattedBattleEndEvent;
  }
  return "Invalid battle event.";
};

const formatHealingEvent = (event) => {
  return `${event.target} has been healed for ${event.amountHealed}. Remaining health is ${event.remainingHealth}/${event.maxHealth}`;
};

const formatReviveEvent = (event) => {
  return `${event.target} has been resurrected with ${event.remainingHealth}/${event.maxHealth} HP`;
};

const formatPoisonEvent = (event) => {
  return `${event.target} took ${event.damage} poison damage. Remaining HP: ${event.remainingHealth}. Poison duration: ${event.remainingDuration}`;
};

const formatRegenerationEvent = (event) => {
  return `${event.target} is regenerating for ${event.amountHealed} HP. His health is now ${event.remainingHealth}/${event.maxHealth} HP. Turns left: ${event.remainingDuration}`;
};

const formatSkippedTurnEvent = (event) => {
  return `${event.character}'s turn has been skipped. Reason: ${event.reason}`;
};

const formatManaRecoveryEvent = (event) => {
  return `${event.character} has recovered ${event.amountRecovered} MP. Current MP: ${event.remainingMana}/${event.maxMana} MP.`;
};

const formatRoundStartEvent = (event) => {
  return `--- Round ${event.roundNumber} ---`;
};

const formatBattleEndEvent = (event) => {
  if (event.outcome === "Round Limit Reached") {
    return event.outcome;
  }
  return `Battle Ended: ${event.outcome}`;
};
