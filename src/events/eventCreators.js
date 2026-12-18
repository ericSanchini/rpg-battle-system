export const createAttackEvent = (
  attacker,
  target,
  abilityName,
  damage,
  isCritical,
) => {
  const attackEvent = {
    type: "attack",
    attacker: attacker.name,
    target: target.name,
    ability: abilityName,
    damage,
    remainingHealth: target.health,
    isCritical: isCritical,
  };
  return attackEvent;
};

export const createHealingEvent = (target, amountHealed) => {
  const healEvent = {
    type: "heal",
    target: target.name,
    amountHealed: amountHealed,
    remainingHealth: target.health,
    maxHealth: target.maxHealth,
  };
  return healEvent;
};

export const createReviveEvent = (target) => {
  const reviveObject = {
    type: "revive",
    target: target.name,
    remainingHealth: target.health,
    maxHealth: target.maxHealth,
    isAlive: target.isAlive,
  };
  return reviveObject;
};

export const createPoisonEvent = (target, damage, remainingDuration) => {
  const poisonObject = {
    type: "poison",
    target: target.name,
    damage: damage,
    remainingHealth: target.health,
    remainingDuration: remainingDuration,
    isAlive: target.isAlive,
  };
  return poisonObject;
};

export const createRegenerationEvent = (
  target,
  amountHealed,
  remainingDuration,
) => {
  const regenObject = {
    type: "regeneration",
    target: target.name,
    amountHealed: amountHealed,
    remainingHealth: target.health,
    maxHealth: target.maxHealth,
    remainingDuration: remainingDuration,
  };
  return regenObject;
};

export const createSkippedTurnEvent = (character, reason) => {
  const skippedTurnObject = {
    type: "skippedTurn",
    character: character.name,
    reason,
  };
  return skippedTurnObject;
};

export const createRoundStartEvent = (roundNumber) => {
  const roundStartEventObject = {
    type: "roundStart",
    roundNumber,
  };
  return roundStartEventObject;
};

export const createBattleEndEvent = (outcome) => {
  const battleEndEventObject = {
    type: "battleEnd",
    outcome,
  };
  return battleEndEventObject;
};

export const createManaRecoveryEvent = (character, amountRecovered) => {
  const manaRecoveryEventObject = {
    type: "manaRecovery",
    character: character.name,
    amountRecovered,
    remainingMana: character.mana,
    maxMana: character.maxMana,
  };
  return manaRecoveryEventObject;
};
