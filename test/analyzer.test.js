import test from "node:test";
import assert from "node:assert/strict";
import { analyzeLogs, samples } from "../src/analyzer.js";

test("detects database timeouts as critical", () => {
  const result = analyzeLogs(samples.database);
  assert.equal(result.severity, "critical");
  assert.match(result.probableCause, /database/i);
  assert.equal(result.summary.errorLines, 2);
});

test("detects memory exhaustion", () => {
  const result = analyzeLogs(samples.memory);
  assert.equal(result.detectedPatterns[0].id, "memory-pressure");
  assert.equal(result.severity, "critical");
});

test("detects authentication failures", () => {
  const result = analyzeLogs(samples.authentication);
  assert.equal(result.severity, "high");
  assert.match(result.probableCause, /authentication/i);
});

test("reports healthy logs when no problem is detected", () => {
  const result = analyzeLogs("INFO server started\nINFO request completed status=200 duration=12ms");
  assert.equal(result.severity, "healthy");
  assert.deepEqual(result.detectedPatterns, []);
});

test("rejects empty input", () => {
  assert.throws(() => analyzeLogs("  "), /Paste at least one/);
});
