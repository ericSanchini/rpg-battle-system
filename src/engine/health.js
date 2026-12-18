export const takeDamage = (character, damage) => {
  character.health = character.health - damage;

  if (character.health <= 0) {
    character.health = 0;
    character.isAlive = false;
  }

  return character;
};

export const heal = (character, amount) => {
  character.health = character.health + amount;

  if (character.health > character.maxHealth) {
    character.health = character.maxHealth;
  }

  return character;
};
