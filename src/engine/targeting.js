export const findCharacter = (heroes, name) => {
  const character = heroes.find((hero) => {
    return hero.name === name;
  });
  return character;
};

export const selectRandomTarget = (characters) => {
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
export const hasSurvivor = (heroes) => {
  const isAnyoneAlive = heroes.some((hero) => {
    return hero.isAlive === true;
  });
  return isAnyoneAlive;
};

export const isEveryoneAlive = (heroes) => {
  const allAlive = heroes.every((hero) => hero.isAlive === true);
  return allAlive;
};

export const getMostInjuredCharacter = (heroes) => {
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
