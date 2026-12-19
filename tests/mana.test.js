import { test } from "node:test";
import assert from "node:assert/strict";
import { hasEnoughMana, consumeMana, restoreMana } from "../src/engine/mana.js";
import { createParty } from "../src/data/characters.js";

// test("takeDamage reduces character health", () => {
//   const character = createParty()[0];
//   takeDamage(character, 100);
//   assert.equal(character.health, 400);
// });

test("has sufficient mana", () => {
  const character = createParty()[0];
  assert.equal(hasEnoughMana(character, 50), true);
});

test("has insufficient mana", () => {
  const character = createParty()[0];
  assert.equal(hasEnoughMana(character, 150), false);
});
