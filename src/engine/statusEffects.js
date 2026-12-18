import { takeDamage, heal } from "./health.js";
import {
  createPoisonEvent,
  createRegenerationEvent,
} from "../events/eventCreators.js";

export const hasStatusEffect = (character, effectName) => {
  return character.statusEffects.some(
    (effect) => effect.name === effectName && effect.duration > 0,
  );
};

export const applyPoison = (character, damage, duration) => {
  if (!character.isAlive) {
    return "Cannot poison a defeated character";
  }

  const isPoisoned = hasStatusEffect(character, "Poison");
  if (isPoisoned) {
    return `${character.name} is already poisoned.`;
  }
  const poisonEffect = { name: "Poison", damage: damage, duration: duration };
  character.statusEffects.push(poisonEffect);
  return `${character.name} is ${poisonEffect.name}ed.`;
};

export const processPoison = (character) => {
  const poisonLog = [];
  if (!character.isAlive) {
    return poisonLog;
  }
  for (const effect of character.statusEffects) {
    if (effect.name === "Poison" && effect.duration > 0) {
      takeDamage(character, effect.damage);
      effect.duration--;
      const poisonEvent = createPoisonEvent(
        character,
        effect.damage,
        effect.duration,
      );
      poisonLog.push(poisonEvent);
      if (!character.isAlive) {
        break;
      }
    }
  }
  return poisonLog;
};

export const applyRegeneration = (character, amount, duration) => {
  if (!character.isAlive) {
    return "Cannot regenerate a defeated character.";
  }
  const isRegenerating = hasStatusEffect(character, "Regeneration");
  if (isRegenerating) {
    return `${character.name} is already regenerating.`;
  }
  const regenerationEffect = {
    name: "Regeneration",
    amount: amount,
    duration: duration,
  };
  character.statusEffects.push(regenerationEffect);
  return `${character.name} has gained regeneration`;
};

export const processRegeneration = (character) => {
  const health = character.health;
  const regenerationLog = [];
  if (!character.isAlive) {
    return regenerationLog;
  }
  for (const effect of character.statusEffects) {
    if (effect.name === "Regeneration" && effect.duration > 0) {
      heal(character, effect.amount);
      const healthRecovered = character.health - health;
      effect.duration--;
      const regenerationEvent = createRegenerationEvent(
        character,
        healthRecovered,
        effect.duration,
      );
      regenerationLog.push(regenerationEvent);
    }
  }
  return regenerationLog;
};

export const applyStun = (character, duration) => {
  if (!character.isAlive) {
    return "Defeated characters cannot be stunned.";
  }
  const isStunned = hasStatusEffect(character, "Stun");
  if (isStunned === true) {
    return `${character.name} is already stunned.`;
  }
  const stunEffect = { name: "Stun", duration: duration };
  character.statusEffects.push(stunEffect);
  return `${character.name} has been stunned.`;
};

export const processStun = (character) => {
  if (!character.isAlive) {
    return false;
  }
  const stunEffect = character.statusEffects.find((effect) => {
    return effect.name === "Stun" && effect.duration > 0;
  });

  if (stunEffect === undefined) {
    return false;
  }
  stunEffect.duration--;
  removeExpiredEffects(character);
  return true;
};

export const removeExpiredEffects = (character) => {
  const statusFilter = character.statusEffects.filter(
    (effect) => effect.duration > 0,
  );
  character.statusEffects = statusFilter;
  return character.statusEffects;
};

export const processPartyStatusEffects = (characters) => {
  const statusEffectLog = [];
  for (const character of characters) {
    const poisonResult = processPoison(character);
    const regenerationResult = processRegeneration(character);
    statusEffectLog.push(...poisonResult, ...regenerationResult);
    removeExpiredEffects(character);
  }
  return statusEffectLog;
};
