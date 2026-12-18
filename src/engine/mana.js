import { createManaRecoveryEvent } from "../events/eventCreators.js";
export const hasEnoughMana = (character, manaCost) => {
  return character.mana >= manaCost;
};

export const consumeMana = (character, manaCost) => {
  if (hasEnoughMana(character, manaCost) === false) {
    return false;
  }
  character.mana -= manaCost;
  return true;
};
// -= subtracts value and assigns the result to the orignal property

export const restoreMana = (character, amount) => {
  character.mana += amount;
  if (character.mana > character.maxMana) {
    character.mana = character.maxMana;
  }
  return character;
};

export const regeneratePartyMana = (characters, amount) => {
  const manaRecoveryLog = [];

  for (const character of characters) {
    if (!character.isAlive) {
      continue;
    }
    const mana = character.mana;
    restoreMana(character, amount);
    const recoveredMana = character.mana - mana;
    if (recoveredMana > 0) {
      manaRecoveryLog.push(createManaRecoveryEvent(character, recoveredMana));
    }
  }
  return manaRecoveryLog;
};
