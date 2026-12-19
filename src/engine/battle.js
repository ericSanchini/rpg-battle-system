import { takeDamage } from "./health.js";
import { findCharacter, selectRandomTarget, hasSurvivor } from "./targeting.js";
import { processStun, processPartyStatusEffects } from "./statusEffects.js";
import {
  selectAbility,
  manaStrike,
  poisonStrike,
  stunStrike,
  calculateAttackDamage,
} from "./combat.js";
import { healerTurn } from "./support.js";
import { regeneratePartyMana } from "./mana.js";
import {
  createAttackEvent,
  createSkippedTurnEvent,
  createRoundStartEvent,
  createBattleEndEvent,
} from "../events/eventCreators.js";

export const attackCharacter = (heroes, name, damage) => {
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

export const characterTurn = (
  name,
  attackers,
  defenders,
  criticalChance = 0.2,
) => {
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

export const partyTurn = (attackers, defenders) => {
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

export const battleRound = (heroes, enemies, healAmount) => {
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

export const getBattleStatus = (heroes, enemies) => {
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

export const simulateBattle = (heroes, enemies, healAmount) => {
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
