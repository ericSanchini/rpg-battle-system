import { test } from "node:test";
import assert from "node:assert/strict";
import { takeDamage, heal } from "../src/engine/health.js";
import { createParty } from "../src/data/characters.js";

test("takeDamage reduces character health", () => {
  const character = createParty()[0];
  takeDamage(character, 100);
  assert.equal(character.health, 400);
});

test("Health cannot fall below zero", () => {
  const character = createParty()[0];
  takeDamage(character, 1000);
  assert.equal(character.health, 0);
});

test("Damage higher than health kills character", () => {
  const character = createParty()[0];
  takeDamage(character, 500);
  assert.equal(character.isAlive, false);
});

test("Damage less than total health will preserve the remainder", () => {
  const character = createParty()[0];
  takeDamage(character, 1);
  assert.equal(character.health, 499);
});

test("Health restored if healed", () => {
  const character = createParty()[0];
  takeDamage(character, 50);
  heal(character, 25);
  assert.equal(character.health, 475);
});

test("Healing cannot go above maximum health", () => {
  const character = createParty()[0];
  takeDamage(character, 300);
  heal(character, 1000);
  assert.equal(character.health, 500);
});
