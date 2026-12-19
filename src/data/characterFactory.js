export const createCharacter = ({
  name,
  job,
  health,
  maxHealth,
  mana,
  maxMana,
  attack,
  abilities = [],
}) => {
  return {
    name,
    job,
    health,
    maxHealth,
    mana,
    maxMana,
    attack,
    abilities: [...abilities],
    isAlive: health > 0,
    statusEffects: [],
  };
};
