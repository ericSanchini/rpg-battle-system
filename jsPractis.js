import { createParty, createEnemies } from "./src/data/characters.js";
import { formatBattleLog } from "./src/events/eventFormatters.js";
import { simulateBattle } from "./src/engine/battle.js";

const party = createParty();
const enemies = createEnemies();

const battleLog = simulateBattle(party, enemies, 100);

console.log(formatBattleLog(battleLog));
console.log(simulateBattle(party, enemies, 100));
