import { enemies, party } from "./src/data/characters.js";
import { formatBattleLog } from "./src/events/eventFormatters.js";
import { simulateBattle } from "./src/engine/battle.js";

const battleLog = simulateBattle(party, enemies, 100);
const formattedBattleLog = formatBattleLog(battleLog);

console.log(formattedBattleLog.join("\n"));
console.log(battleLog.length === formattedBattleLog.length);
console.log(!formattedBattleLog.includes("Invalid battle event."));
