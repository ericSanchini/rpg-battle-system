import { abilityDefinitions } from "../data/abilities.js";
import { takeDamage } from "./health.js";
import { hasEnoughMana, consumeMana } from "./mana.js";
import { hasStatusEffect, applyPoison, applyStun } from "./statusEffects.js";
import { createAttackEvent } from "../events/eventCreators.js";

export const isCriticalHit = (criticalChance) => {
  const roll = Math.random();
  return roll < criticalChance;
};

export const calculateAttackDamage = (attacker, criticalChance) => {
  const isCritical = isCriticalHit(criticalChance);
  if (isCritical) {
    return attacker.attack * 2;
  }
  return attacker.attack;
};

export const manaStrike = (attacker, target) => {
  const ability = abilityDefinitions["Mana Strike"];
  const manaCost = ability.manaCost;
  const damageMultiplier = ability.damageMultiplier;
  if (!attacker.isAlive) {
    return `${attacker.name} cannot attack.`;
  }
  if (!target.isAlive) {
    return `${target.name} is already defeated.`;
  }
  if (consumeMana(attacker, manaCost) === false) {
    return "You don't have enough mana.";
  }
  const damage = attacker.attack * damageMultiplier;
  takeDamage(target, damage);
  return createAttackEvent(attacker, target, "Mana Strike", damage, false);
};

export const poisonStrike = (attacker, target) => {
  const ability = abilityDefinitions["Poison Strike"];
  const manaCost = ability.manaCost;
  const damageMultiplier = ability.damageMultiplier;
  const poisonDamage = ability.poisonDamage;
  const poisonDuration = ability.duration;

  if (!attacker.isAlive) {
    return `${attacker.name} is defeated and unable to cast Poison Strike`;
  }
  if (!target.isAlive) {
    return `${target.name} is defeated and unable to cast Poison Strike`;
  }

  if (consumeMana(attacker, manaCost) === false) {
    return "You don't have enough mana.";
  }
  const damage = attacker.attack * damageMultiplier;
  takeDamage(target, damage);
  if (target.isAlive) {
    applyPoison(target, poisonDamage, poisonDuration);
  }
  return createAttackEvent(attacker, target, "Poison Strike", damage, false);
};

export const selectAbility = (character, target) => {
  if (
    canUseAbility(character, "Stun Strike") &&
    !hasStatusEffect(target, "Stun")
  ) {
    return "Stun Strike";
  }
  if (
    canUseAbility(character, "Poison Strike") &&
    !hasStatusEffect(target, "Poison")
  ) {
    return "Poison Strike";
  }
  if (canUseAbility(character, "Mana Strike")) {
    return "Mana Strike";
  }
  return "Normal Attack";
};

export const canUseAbility = (character, abilityName) => {
  const ability = abilityDefinitions[abilityName];
  if (!ability) {
    return false;
  }
  const knowAbility = character.abilities.includes(abilityName);
  const enoughMana = hasEnoughMana(character, ability.manaCost);
  return knowAbility && enoughMana;
};

export const stunStrike = (attacker, target) => {
  const ability = abilityDefinitions["Stun Strike"];
  const manaCost = ability.manaCost;
  const stunDamage = attacker.attack * ability.damageMultiplier;
  const stunDuration = ability.duration;

  if (!attacker.isAlive) {
    return "Cannot stun defeated characters";
  }
  if (!target.isAlive) {
    return "Cannot Stun defeated enemies";
  }
  const useMana = consumeMana(attacker, manaCost);
  if (!useMana) {
    return `${attacker.name} doesn't have enough mana.`;
  }

  takeDamage(target, stunDamage);
  applyStun(target, stunDuration);
  const attackEvent = createAttackEvent(
    attacker,
    target,
    "Stun Strike",
    stunDamage,
    false,
  );
  return attackEvent;
};
