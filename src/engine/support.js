import { heal } from "./health.js";
import {
  findCharacter,
  getMostInjuredCharacter,
  isEveryoneAlive,
} from "./targeting.js";
import {
  createHealingEvent,
  createReviveEvent,
} from "../events/eventCreators.js";

export const healCharacter = (heroes, name, amount) => {
  const target = findCharacter(heroes, name);
  if (!target) {
    return `${name} "Character not found"`;
  }
  if (target.isAlive === false) {
    return `${name} "Cannot heal a dead character"`;
  }
  return heal(target, amount);
};

export const reviveCharacter = (heroes, name) => {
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

export const getTotalHealth = (heroes) => {
  const totalHealth = heroes.reduce((sum, hero) => sum + hero.health, 0);
  return totalHealth;
};

export const getPartyHealthPercentage = (heroes) => {
  const currentHealth = getTotalHealth(heroes);
  const totalMaxHealth = heroes.reduce((sum, hero) => sum + hero.maxHealth, 0);
  const healthPercentage = (currentHealth / totalMaxHealth) * 100;
  return healthPercentage;
};

export const autoHeal = (heroes, amount) => {
  const target = getMostInjuredCharacter(heroes);

  if (target === undefined) {
    return "No living characters to heal";
  }
  const previousHealth = target.health;
  heal(target, amount);
  const amountHealed = target.health - previousHealth;

  return createHealingEvent(target, amountHealed);
};

export const autoRevive = (heroes) => {
  const target = heroes.find((hero) => !hero.isAlive);
  if (target === undefined) {
    return "No dead characters to revive.";
  }
  reviveCharacter(heroes, target.name);
  const reviveEvent = createReviveEvent(target);
  return reviveEvent;
};

export const needsHealing = (heroes) => {
  const hasInjuredCharacters = heroes.some(
    (hero) => hero.isAlive && hero.health < hero.maxHealth,
  );
  return hasInjuredCharacters;
};

export const healerTurn = (heroes, amount) => {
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
