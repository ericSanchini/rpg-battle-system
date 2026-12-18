import { abilityDefinitions } from "./src/data/abilities.js";
import { enemies, party } from "./src/data/characters.js";
import {
  createAttackEvent,
  createHealingEvent,
  createReviveEvent,
  createPoisonEvent,
  createRegenerationEvent,
  createSkippedTurnEvent,
  createRoundStartEvent,
  createBattleEndEvent,
  createManaRecoveryEvent,
} from "./src/events/eventCreators.js";
import { formatBattleLog } from "./src/events/eventFormatters.js";
import { takeDamage, heal } from "./src/engine/health.js";
import {
  findCharacter,
  selectRandomTarget,
  hasSurvivor,
  isEveryoneAlive,
  getMostInjuredCharacter,
} from "./src/engine/targeting.js";

import {
  hasEnoughMana,
  consumeMana,
  restoreMana,
  regeneratePartyMana,
} from "./src/engine/mana.js";
import {
  processPartyStatusEffects,
  removeExpiredEffects,
  processStun,
  applyStun,
  processRegeneration,
  applyRegeneration,
  processPoison,
  applyPoison,
  hasStatusEffect,
} from "./src/engine/statusEffects.js";

import {
  isCriticalHit,
  calculateAttackDamage,
  canUseAbility,
  selectAbility,
  manaStrike,
  poisonStrike,
  stunStrike,
} from "./src/engine/combat.js";

const attackCharacter = (heroes, name, damage) => {
  const target = findCharacter(heroes, name);

  if (!target) {
    return "Character not found.";
  }

  if (target.isAlive === false) {
    return "Character is already dead.";
  }

  takeDamage(target, damage);
  return target;
};

const healCharacter = (heroes, name, amount) => {
  const target = findCharacter(heroes, name);
  if (!target) {
    return `${name} "Character not found"`;
  }
  if (target.isAlive === false) {
    return `${name} "Cannot heal a dead character"`;
  }
  return heal(target, amount);
};

const reviveCharacter = (heroes, name) => {
  const target = findCharacter(heroes, name);
  if (!target) {
    return `${name} "Character not found"`;
  }
  if (target.isAlive) {
    return `${name} "Character is already alive"`;
  }
  target.health = target.maxHealth * 0.5;
  target.isAlive = true;
  return target;
};

const getTotalHealth = (heroes) => {
  const totalHealth = heroes.reduce((sum, hero) => sum + hero.health, 0);
  return totalHealth;
};

const getPartyHealthPercentage = (heroes) => {
  const currentHealth = getTotalHealth(heroes);
  const totalMaxHealth = heroes.reduce((sum, hero) => sum + hero.maxHealth, 0);
  const healthPercentage = (currentHealth / totalMaxHealth) * 100;
  return healthPercentage;
};

const autoHeal = (heroes, amount) => {
  const target = getMostInjuredCharacter(heroes);

  if (target === undefined) {
    return "No living characters to heal";
  }
  const previousHealth = target.health;
  heal(target, amount);
  const amountHealed = target.health - previousHealth;

  return createHealingEvent(target, amountHealed);
};

const autoRevive = (heroes) => {
  const target = heroes.find((hero) => !hero.isAlive);
  if (target === undefined) {
    return "No dead characters to revive.";
  }
  reviveCharacter(heroes, target.name);
  const reviveEvent = createReviveEvent(target);
  return reviveEvent;
};

const needsHealing = (heroes) => {
  const hasInjuredCharacters = heroes.some(
    (hero) => hero.isAlive && hero.health < hero.maxHealth,
  );
  return hasInjuredCharacters;
};

const healerTurn = (heroes, amount) => {
  const allAlive = isEveryoneAlive(heroes);
  if (!allAlive) {
    const reviveEvent = autoRevive(heroes, amount);
    return reviveEvent;
  }
  const hasInjuredCharacters = needsHealing(heroes);
  if (hasInjuredCharacters) {
    const healingEvent = autoHeal(heroes, amount);
    return healingEvent;
  }
  return "No healing or resurrection needed";
};

const characterTurn = (name, attackers, defenders, criticalChance = 0.2) => {
  const attacker = findCharacter(attackers, name);
  // const defender = findCharacter(defenders, name)
  if (!attacker || attacker.isAlive === false) {
    return "This character cannot attack.";
  }
  const shouldSkipTurn = processStun(attacker);
  if (shouldSkipTurn) {
    return createSkippedTurnEvent(attacker, "Stun");
  }
  const target = selectRandomTarget(defenders);
  if (!target) {
    return "No remaining targets";
  }
  const selectedAbility = selectAbility(attacker, target);
  if (selectedAbility === "Mana Strike") {
    return manaStrike(attacker, target);
  }
  if (selectedAbility === "Stun Strike") {
    return stunStrike(attacker, target);
  }
  if (selectedAbility === "Poison Strike") {
    return poisonStrike(attacker, target);
  }
  const damage = calculateAttackDamage(attacker, criticalChance);
  const isCritical = damage > attacker.attack;
  takeDamage(target, damage);
  return createAttackEvent(
    attacker,
    target,
    selectedAbility,
    damage,
    isCritical,
  );
};

const partyTurn = (attackers, defenders) => {
  const battleLog = [];
  for (const attacker of attackers) {
    if (!hasSurvivor(defenders)) {
      break;
    }
    if (attacker.isAlive === false) {
      continue;
    }
    const attackResult = characterTurn(attacker.name, attackers, defenders);
    battleLog.push(attackResult);
  }
  return battleLog;
};

const battleRound = (heroes, enemies, healAmount) => {
  const heroStatusLog = processPartyStatusEffects(heroes);
  const enemyStatusEffectLog = processPartyStatusEffects(enemies);
  const manaRegenAmount = 10;
  const battleLog = [];
  const battleStatus = getBattleStatus(heroes, enemies);

  battleLog.push(...heroStatusLog, ...enemyStatusEffectLog);

  if (battleStatus !== "Ongoing") {
    return battleLog;
  }

  const heroAttacks = partyTurn(heroes, enemies);
  battleLog.push(...heroAttacks);

  if (hasSurvivor(enemies) === false) {
    return battleLog;
  }
  const enemyAttacks = partyTurn(enemies, heroes);
  battleLog.push(...enemyAttacks);
  if (hasSurvivor(heroes) === false) {
    return battleLog;
  }
  const healerResult = healerTurn(heroes, healAmount);
  const heroBattleLog = regeneratePartyMana(heroes, manaRegenAmount);
  const enemyBattleLog = regeneratePartyMana(enemies, manaRegenAmount);

  battleLog.push(healerResult);
  battleLog.push(...heroBattleLog, ...enemyBattleLog);

  return battleLog;
};

const getBattleStatus = (heroes, enemies) => {
  const heroesAlive = hasSurvivor(heroes);
  const enemiesAlive = hasSurvivor(enemies);
  if (!heroesAlive && !enemiesAlive) {
    return "Draw";
  }
  if (!heroesAlive) {
    return "Defeat";
  }
  if (!enemiesAlive) {
    return "Victory";
  }
  return "Ongoing";
};

const simulateBattle = (heroes, enemies, healAmount) => {
  const battleLog = [];
  let roundNumber = 1;
  while (getBattleStatus(heroes, enemies) === "Ongoing" && roundNumber <= 100) {
    battleLog.push(createRoundStartEvent(roundNumber));
    const roundLog = battleRound(heroes, enemies, healAmount);
    battleLog.push(...roundLog);
    roundNumber++;
  }

  const finalStatus = getBattleStatus(heroes, enemies);
  if (finalStatus === "Ongoing") {
    battleLog.push(createBattleEndEvent("Round Limit Reached"));
  } else {
    battleLog.push(createBattleEndEvent(finalStatus));
  }
  return battleLog;
};

const testBattleLog = simulateBattle(testHeroes, testEnemies, 0);

const roundStartEvents = testBattleLog.filter(
  (event) => event.type === "roundStart",
);

const battleEndEvents = testBattleLog.filter(
  (event) => event.type === "battleEnd",
);

const battleLog = simulateBattle(party, enemies, 100);
const formattedBattleLog = formatBattleLog(battleLog);

console.log(formattedBattleLog.join("\n"));
console.log(battleLog.length === formattedBattleLog.length);
console.log(!formattedBattleLog.includes("Invalid battle event."));
