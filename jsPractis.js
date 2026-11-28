
// const testParty = [
//     { name: "Cloud", health: 500, maxHealth: 500, isAlive: true },
//     { name: "Tifa", health: 100, maxHealth: 300, isAlive: true },
//     { name: "Barret", health: 0, maxHealth: 400, isAlive: false }
// ];

const party = [
    { name: "Eric", health: 500, maxHealth: 500, isAlive: true },
    { name: "Ren", health: 300, maxHealth: 300, isAlive: true },
    { name: "Geoff", health: 250, maxHealth: 400, isAlive: true },
    { name: "Oz", health: 250, maxHealth: 250, isAlive: true },
    { name: "Bo", health: 600, maxHealth: 600, isAlive: true },
    {name: "Fuksan", health: 100, maxHealth: 100, isAlive: false}
];

const enemies = [
    { name: "Goblin", health: 200, maxHealth: 200, isAlive: true },
    { name: "Orc", health: 400, maxHealth: 400, isAlive: true },
    { name: "Dark Knight", health: 600, maxHealth: 600, isAlive: true },
    { name: "Dark Mage", health: 300, maxHealth: 300, isAlive: true }
];

const findCharacter = (heroes, name) => {
    const character = heroes.find((hero) => {
        return hero.name === name;
    });
    return character;
};

const takeDamage = (character, damage) => {
    character.health = character.health - damage;

    if (character.health <= 0) {
        character.health = 0;
        character.isAlive = false;
    }

    return character;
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

const heal = (character, amount) => {
    character.health = character.health + amount;

    if (character.health > character.maxHealth) {
        character.health = character.maxHealth;
    }

    return character;
};






const healCharacter = (heroes, name, amount) => {
    const target = findCharacter(heroes, name)
    if(!target){
      return(`${name} "Character not found"`)
    }
    if(target.isAlive === false){
      return (`${name} "Cannot heal a dead character"`)
    }
   return heal(target, amount)
    
}


const reviveCharacter = (heroes, name) => {
   const target = findCharacter(heroes, name)
    if(!target){
      return(`${name} "Character not found"`)
    }
    if(target.isAlive){
      return (`${name} "Character is already alive"`)
    }
      target.health = target.maxHealth * 0.5;
      target.isAlive = true
      return target
}

const hasSurvivor = (heroes) => {
  const isAnyoneAlive = heroes.some((hero)=>{
     return hero.isAlive === true
  });
  return isAnyoneAlive
}

console.log(hasSurvivor(party))


const isEveryoneAlive = (heroes) => {
  const allAlive = heroes.every((hero)=> hero.isAlive === true)
  return allAlive


}

console.log(isEveryoneAlive(party))



const getTotalHealth = (heroes) => {
  const totalHealth = heroes.reduce((sum, hero)=>sum + hero.health, 0)
  return totalHealth
}

console.log(getTotalHealth(party))



const getPartyHealthPercentage = (heroes) =>{
  const currentHealth = getTotalHealth(heroes)
  const totalMaxHealth = heroes.reduce((sum, hero) =>sum + hero.maxHealth, 0)
  const healthPercentage = currentHealth / totalMaxHealth * 100;
  return healthPercentage;

}

console.log(getPartyHealthPercentage(party))





const getMostInjuredCharacter = (heroes) => {
  const livingHeroes = heroes.filter((hero)=>hero.isAlive === true)
  if(livingHeroes.length === 0){
    return undefined
    
  }
  const mostInjured = livingHeroes.reduce((min, hero) => {
    const minHealthRatio = min.health / min.maxHealth
    const heroHealthRatio = hero.health / hero.maxHealth
    return minHealthRatio > heroHealthRatio ? hero : min;}, livingHeroes[0])
  return mostInjured

}

console.log(getMostInjuredCharacter(party))


const autoHeal = (heroes, amount) => {
  const target = getMostInjuredCharacter(heroes)
  if(target === undefined){
    return "No living characters to heal"
  }
heal(target, amount)
return target
  
}

console.log(autoHeal(party, 25))



const autoRevive = (heroes) => {
  const target = heroes.find((hero)=>!hero.isAlive)
  if(target === undefined){
    return "No dead characters to revive."
  }
  reviveCharacter(heroes, target.name)
  return target;

}

console.log(autoRevive(party))



const healerTurn = (heroes, amount) =>{
  const allAlive = isEveryoneAlive(heroes)
  if(!allAlive){
    return autoRevive(heroes)
  }
  const hasInjuredCharacters = needsHealing(heroes)
  if(hasInjuredCharacters){
    return autoHeal(heroes, amount)
  }
  return "No healing or resurrection needed"
}

const needsHealing = (heroes) => {
  const hasInjuredCharacters = heroes.some((hero)=>hero.isAlive && hero.health < hero.maxHealth)
  return hasInjuredCharacters
}

const selectRandomTarget = (characters) => {
   const isAnyoneAlive = hasSurvivor(characters)
    if(!isAnyoneAlive){
      return null
    }else{
      const livingHeroes = characters.filter((character)=>
        character.isAlive === true)
        console.log(livingHeroes)
      const randomHeroesIndex = Math.floor(Math.random() * livingHeroes.length)
      console.log(randomHeroesIndex)
      
      const randomHero = livingHeroes[randomHeroesIndex]
return randomHero
    }
    
    

  
}

console.log(selectRandomTarget(party))
console.log(selectRandomTarget(party))
console.log(selectRandomTarget(party))
console.log(selectRandomTarget(party))
console.log(selectRandomTarget(party))