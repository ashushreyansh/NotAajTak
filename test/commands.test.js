import test from "node:test";
import assert from "node:assert/strict";
import { parseCommand } from "../src/commands.js";

test("understands news commands", () => {
  assert.deepEqual(parseCommand("Give me the latest technology news.").query, {
    category: "technology",
  });
  assert.deepEqual(parseCommand("What's up with OpenAI?").query, {
    q: "openai",
  });
  assert.deepEqual(parseCommand("news from Tech Crunch").query, {
    source: "techcrunch",
  });
});

test("understands article numbers and controls", () => {
  assert.equal(parseCommand("open article number four").number, 4);
  assert.equal(parseCommand("go back").type, "back");
  assert.equal(parseCommand("stop").type, "stop");
  assert.equal(parseCommand("banana").type, "unknown");
});
