import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import vm from "node:vm";

function loadRemoveCodeBlocks() {
  const source = readFileSync(new URL("../vendor/mem0-oss.mjs", import.meta.url), "utf8");
  const match = source.match(/function removeCodeBlocks\(text\) \{[\s\S]*?\n\}/);

  assert.ok(match, "removeCodeBlocks helper should exist in vendored mem0 build");

  const sandbox = {};
  vm.runInNewContext(`${match[0]}; globalThis.removeCodeBlocks = removeCodeBlocks;`, sandbox);
  return sandbox.removeCodeBlocks;
}

test("removeCodeBlocks preserves multiline JSON from fenced LLM responses", () => {
  const removeCodeBlocks = loadRemoveCodeBlocks();
  const response = [
    "```json",
    '{',
    '  "facts": ["user likes coffee"]',
    '}',
    "```",
  ].join("\n");

  const cleaned = removeCodeBlocks(response);

  assert.deepEqual(JSON.parse(cleaned), { facts: ["user likes coffee"] });
});

test("removeCodeBlocks keeps original text when a fence contains no content", () => {
  const removeCodeBlocks = loadRemoveCodeBlocks();

  assert.equal(removeCodeBlocks("```json\n```"), "```json\n```");
});
