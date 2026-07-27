#!/usr/bin/env node
import fs from "node:fs";
import { analyzeLogs } from "./analyzer.js";

const colors = {
  reset: "\x1b[0m",
  bold: "\x1b[1m",
  dim: "\x1b[2m",
  red: "\x1b[31m",
  yellow: "\x1b[33m",
  green: "\x1b[32m",
  cyan: "\x1b[36m"
};

const severityColor = {
  critical: colors.red,
  high: colors.red,
  medium: colors.yellow,
  low: colors.yellow,
  healthy: colors.green
};

export function formatReport(result, useColor = true) {
  const c = useColor ? colors : Object.fromEntries(Object.keys(colors).map(key => [key, ""]));
  const levelColor = useColor ? severityColor[result.severity] : "";
  const patterns = result.detectedPatterns.length
    ? result.detectedPatterns.map(item => `  - ${item.id} (${item.occurrences} match${item.occurrences === 1 ? "" : "es"})`).join("\n")
    : "  - No known failure patterns";
  const actions = result.recommendedActions.map((action, index) => `  ${index + 1}. ${action}`).join("\n");

  return [
    `${c.bold}${c.cyan}AI LOG ANALYZER${c.reset}`,
    `${c.dim}${"─".repeat(58)}${c.reset}`,
    "",
    `${c.bold}SEVERITY${c.reset}       ${levelColor}${c.bold}${result.severity.toUpperCase()}${c.reset}`,
    `${c.bold}LOG SUMMARY${c.reset}    ${result.summary.totalLines} lines · ${result.summary.errorLines} errors · ${result.summary.warningLines} warnings`,
    "",
    `${c.bold}PROBABLE CAUSE${c.reset}`,
    result.probableCause,
    "",
    `${c.bold}DETECTED SIGNALS${c.reset}`,
    patterns,
    "",
    `${c.bold}RECOMMENDED ACTIONS${c.reset}`,
    actions,
    "",
    `${c.dim}This is an explainable rule-based diagnosis. Verify before acting.${c.reset}`
  ].join("\n");
}

function usage() {
  return `AI Log Analyzer

Usage:
  node src/cli.js <log-file>
  cat application.log | node src/cli.js
  npm run demo

Options:
  --json      Print machine-readable JSON
  --no-color  Disable terminal colors
  --fail-on-critical  Exit with code 2 for critical findings
  --help      Show this message`;
}

async function readStdin() {
  const chunks = [];
  for await (const chunk of process.stdin) chunks.push(chunk);
  return Buffer.concat(chunks).toString("utf8");
}

export async function run(args = process.argv.slice(2)) {
  if (args.includes("--help") || args.includes("-h")) {
    console.log(usage());
    return 0;
  }

  const file = args.find(arg => !arg.startsWith("-"));
  let logs;
  if (file) {
    if (!fs.existsSync(file)) throw new Error(`Log file not found: ${file}`);
    logs = fs.readFileSync(file, "utf8");
  } else if (!process.stdin.isTTY) {
    logs = await readStdin();
  } else {
    console.log(usage());
    return 1;
  }

  const result = analyzeLogs(logs);
  console.log(args.includes("--json") ? JSON.stringify(result, null, 2) : formatReport(result, !args.includes("--no-color")));
  return args.includes("--fail-on-critical") && result.severity === "critical" ? 2 : 0;
}

if (process.argv[1] && import.meta.url === new URL(`file://${process.argv[1]}`).href) {
  run().then(code => { process.exitCode = code; }).catch(error => {
    console.error(`Error: ${error.message}`);
    process.exitCode = 1;
  });
}
