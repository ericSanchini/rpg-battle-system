export const abilityDefinitions = {
  "Mana Strike": {
    manaCost: 25,
    damageMultiplier: 1.5,
  },

  "Poison Strike": {
    manaCost: 20,
    damageMultiplier: 1,
    statusEffect: "Poison",
    duration: 3,
    poisonDamage: 30,
  },

  "Stun Strike": {
    manaCost: 30,
    damageMultiplier: 0.75,
    statusEffect: "Stun",
    duration: 1,
  },
};
