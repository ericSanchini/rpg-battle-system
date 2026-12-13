const party = [
  {
    name: "Eric",
    health: 500,
    maxHealth: 500,
    job: "Gunbreaker",
    abilities: ["Mana Strike", "Stun Strike"],
    mana: 100,
    maxMana: 100,
    attack: 200,
    isAlive: true,
    statusEffects: [],
  },
  {
    name: "Ren",
    health: 300,
    maxHealth: 300,
    job: "Rogue",
    abilities: ["Poison Strike"],
    mana: 75,
    maxMana: 75,
    attack: 130,
    isAlive: true,
    statusEffects: [],
  },
  {
    name: "Geoff",
    health: 400,
    maxHealth: 400,
    job: "Warrior",
    abilities: ["Stun Strike"],
    mana: 50,
    maxMana: 50,
    attack: 100,
    isAlive: true,
    statusEffects: [],
  },
  {
    name: "Oz",
    health: 250,
    maxHealth: 250,
    job: "Spellblade",
    mana: 50,
    maxMana: 50,
    abilities: ["Mana Strike", "Poison Strike"],
    attack: 100,
    isAlive: true,
    statusEffects: [],
  },
  {
    name: "Bo",
    health: 450,
    maxHealth: 450,
    job: "Guardian",
    mana: 25,
    maxMana: 25,
    abilities: ["Stun Strike"],
    attack: 100,
    isAlive: true,
    statusEffects: [],
  },
  {
    name: "Fuksan",
    health: 0,
    mana: 0,
    maxMana: 25,
    maxHealth: 100,
    abilities: [],
    job: "Apprentice",
    attack: 10,
    isAlive: false,
    statusEffects: [],
  },
];

const enemies = [
  {
    name: "Goblin",
    health: 200,
    maxHealth: 200,
    job: "Scout",
    mana: 0,
    maxMana: 0,
    abilities: [],
    attack: 40,
    isAlive: true,
    statusEffects: [],
  },
  {
    name: "Orc",
    health: 400,
    maxHealth: 400,
    job: "Berserker",
    mana: 25,
    maxMana: 25,
    abilities: ["Stun Strike"],
    attack: 80,
    isAlive: true,
    statusEffects: [],
  },
  {
    name: "Dark Knight",
    health: 600,
    maxHealth: 600,
    job: "Dark Knight",
    mana: 75,
    maxMana: 75,
    abilities: ["Mana Strike", "Stun Strike"],
    attack: 120,
    isAlive: true,
    statusEffects: [],
  },
  {
    name: "Dark Mage",
    health: 300,
    maxHealth: 300,
    job: "Sorcerer",
    mana: 100,
    maxMana: 100,
    abilities: ["Poison Strike", "Mana Strike"],
    attack: 100,
    isAlive: true,
    statusEffects: [],
  },
];

const abilityDefinitions = {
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

const findCharacter = (heroes, name) => {
  const character = heroes.find((hero) => {
    return hero.name === name;
  });
  return character;
};

const selectRandomTarget = (characters) => {
  const isAnyoneAlive = hasSurvivor(characters);
  if (!isAnyoneAlive) {
    return null;
  }
  const livingHeroes = characters.filter(
    (character) => character.isAlive === true,
  );
  const randomHeroesIndex = Math.floor(Math.random() * livingHeroes.length);
  const randomHero = livingHeroes[randomHeroesIndex];
  return randomHero;
};

const hasEnoughMana = (character, manaCost) => {
  return character.mana >= manaCost;
};

const consumeMana = (character, manaCost) => {
  if (hasEnoughMana(character, manaCost) === false) {
    return false;
  }
  character.mana -= manaCost;
  return true;
};
// -= subtracts value and assigns the result to the orignal property

const restoreMana = (character, amount) => {
  character.mana += amount;
  if (character.mana > character.maxMana) {
    character.mana = character.maxMana;
  }
  return character;
};

const regeneratePartyMana = (characters, amount) => {
  for (const character of characters) {
    if (!character.isAlive) {
      continue;
    }
    restoreMana(character, amount);
  }
  return characters;
};

const hasStatusEffect = (character, effectName) => {
  return character.statusEffects.some(
    (effect) => effect.name === effectName && effect.duration > 0,
  );
};

const applyPoison = (character, damage, duration) => {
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

const applyRegeneration = (character, amount, duration) => {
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

const applyStun = (character, duration) => {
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

const processStun = (character) => {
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

const processRegeneration = (character) => {
  const regenerationLog = [];
  if (!character.isAlive) {
    return regenerationLog;
  }
  for (const effect of character.statusEffects) {
    if (effect.name === "Regeneration" && effect.duration > 0) {
      heal(character, effect.amount);
      effect.duration--;
      regenerationLog.push(`${character.name} / ${character.health}`);
    }
  }
  return regenerationLog;
};

const takeDamage = (character, damage) => {
  character.health = character.health - damage;

  if (character.health <= 0) {
    character.health = 0;
    character.isAlive = false;
  }

  return character;
};

const processPoison = (character) => {
  const poisonLog = [];
  if (!character.isAlive) {
    return poisonLog;
  }
  for (const effect of character.statusEffects) {
    if (effect.name === "Poison" && effect.duration > 0) {
      takeDamage(character, effect.damage);
      effect.duration--;
      poisonLog.push(`${character.name} took ${effect.damage} poison damage`);
      if (!character.isAlive) {
        break;
      }
    }
  }
  return poisonLog;
};

const removeExpiredEffects = (character) => {
  const statusFilter = character.statusEffects.filter(
    (effect) => effect.duration > 0,
  );
  character.statusEffects = statusFilter;
  return character.statusEffects;
};

const processPartyStatusEffects = (characters) => {
  const statusEffectLog = [];
  for (const character of characters) {
    const poisonResult = processPoison(character);
    const regenerationResult = processRegeneration(character);
    statusEffectLog.push(...poisonResult, ...regenerationResult);
    removeExpiredEffects(character);
  }
  return statusEffectLog;
};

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

const isCriticalHit = (criticalChance) => {
  const roll = Math.random();
  return roll < criticalChance;
};

const calculateAttackDamage = (attacker, criticalChance) => {
  const isCritical = isCriticalHit(criticalChance);
  if (isCritical) {
    return attacker.attack * 2;
  }
  return attacker.attack;
};

const manaStrike = (attacker, target) => {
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
  return `${attacker.name} used Mana Strike! ${target.name} took ${damage} damage!`;
};

const poisonStrike = (attacker, target) => {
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
  return `${attacker.name} used Poison Strike ${target.name} took ${damage} damage!`;
};

const selectAbility = (character, target) => {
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

const heal = (character, amount) => {
  character.health = character.health + amount;

  if (character.health > character.maxHealth) {
    character.health = character.maxHealth;
  }

  return character;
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

const hasSurvivor = (heroes) => {
  const isAnyoneAlive = heroes.some((hero) => {
    return hero.isAlive === true;
  });
  return isAnyoneAlive;
};

const isEveryoneAlive = (heroes) => {
  const allAlive = heroes.every((hero) => hero.isAlive === true);
  return allAlive;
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

const getMostInjuredCharacter = (heroes) => {
  const livingHeroes = heroes.filter((hero) => hero.isAlive === true);
  if (livingHeroes.length === 0) {
    return undefined;
  }
  const mostInjured = livingHeroes.reduce((min, hero) => {
    const minHealthRatio = min.health / min.maxHealth;
    const heroHealthRatio = hero.health / hero.maxHealth;
    return minHealthRatio > heroHealthRatio ? hero : min;
  }, livingHeroes[0]);
  return mostInjured;
};

const autoHeal = (heroes, amount) => {
  const target = getMostInjuredCharacter(heroes);
  if (target === undefined) {
    return "No living characters to heal";
  }
  heal(target, amount);
  return target;
};

const autoRevive = (heroes) => {
  const target = heroes.find((hero) => !hero.isAlive);
  if (target === undefined) {
    return "No dead characters to revive.";
  }
  reviveCharacter(heroes, target.name);
  return target;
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
    const revivedCharacter = autoRevive(heroes);
    return `${revivedCharacter.name} was resurrected with ${revivedCharacter.health} HP`;
  }
  const hasInjuredCharacters = needsHealing(heroes);
  if (hasInjuredCharacters) {
    const healedCharacter = autoHeal(heroes, amount);
    return `${healedCharacter.name} was healed and now has ${healedCharacter.health}/${healedCharacter.maxHealth} HP`;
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
    return `${attacker.name} is stunned. Turn skipped.`;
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
  takeDamage(target, damage);
  if (damage > attacker.attack) {
    return `CRITICAL HIT! ${attacker.name} attacked ${target.name} for ${damage}, ${target.name} now has ${target.health} HP.`;
  }
  return `${attacker.name} attacked ${target.name} for ${damage}, ${target.name} now has ${target.health} HP`;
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
    battleLog.push(battleStatus);
    return battleLog;
  }

  const heroAttacks = partyTurn(heroes, enemies);
  battleLog.push(...heroAttacks);

  if (hasSurvivor(enemies) === false) {
    battleLog.push("Victory!");
    return battleLog;
  }
  const enemyAttacks = partyTurn(enemies, heroes);
  battleLog.push(...enemyAttacks);
  if (hasSurvivor(heroes) === false) {
    battleLog.push("Defeat");
    return battleLog;
  }
  const healerResult = healerTurn(heroes, healAmount);
  battleLog.push(healerResult);
  regeneratePartyMana(heroes, manaRegenAmount);
  regeneratePartyMana(enemies, manaRegenAmount);
  battleLog.push("Living character regenerated mana.");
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
    battleLog.push(`--- Round ${roundNumber} ---`);
    const roundLog = battleRound(heroes, enemies, healAmount);
    battleLog.push(...roundLog);
    roundNumber++;
  }

  const finalStatus = getBattleStatus(heroes, enemies);
  if (finalStatus === "Ongoing") {
    battleLog.push("Round Limit Reached");
  } else {
    battleLog.push(`Battle Ended: ${finalStatus}`);
  }
  return battleLog;
};

const stunStrike = (attacker, target) => {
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
  return `${attacker.name} used Stun Strike on ${target.name} for ${stunDamage}.`;
};

const canUseAbility = (character, abilityName) => {
  const ability = abilityDefinitions[abilityName];
  if (!ability) {
    return false;
  }
  const knowAbility = character.abilities.includes(abilityName);
  const enoughMana = hasEnoughMana(character, ability.manaCost);
  return knowAbility && enoughMana;
};

// console.log(selectAbility(party[0]));
// console.log(selectAbility(party[1]));
// console.log(selectAbility(party[2]));
// console.log(selectAbility(party[4]));
// console.log(selectAbility(enemies[0]));
// console.log(selectAbility(enemies[3]));

// console.log(characterTurn("Eric", party, [enemies[2]], 0));
// console.log(characterTurn("Ren", party, [enemies[2]], 0));
// console.log(characterTurn("Bo", party, [enemies[2]], 0));

// console.log(enemies[2].health);
// console.log(enemies[2].statusEffects);

// console.log(stunStrike(party[0], enemies[2]));
// console.log(party[0].mana);
// console.log(enemies[2].health);
// console.log(enemies[2].statusEffects);

// console.log(characterTurn("Eric", party, [enemies[2]], 0));
// console.log(characterTurn("Eric", party, [enemies[2]], 0));
// console.log(characterTurn("Ren", party, [enemies[2]], 0));
// console.log(enemies[2].health);
// console.log(party[0].mana);
// console.log(party[1].mana);

const battleLog = simulateBattle(party, enemies, 100);

console.log(battleLog);

console.log(battleLog.every((entry) => typeof entry === "string"));

console.log(party.every((character) => Number.isFinite(character.health)));

console.log(enemies.every((character) => Number.isFinite(character.health)));
