# AI Log Analyzer CLI

A simple command-line project that turns raw application logs into a clear diagnosis and recommended next steps. There is no website, server, account, or external service.

## Features

- Analyze a log file or pipe logs directly from another command
- Detect database, memory, authentication, availability, and latency problems
- Assign a severity level
- Explain the probable cause
- Recommend practical troubleshooting steps
- Print a readable terminal report or JSON
- Include realistic sample log files
- Keep all processing on your computer
- Run without third-party dependencies

## How it works

The analyzer uses a small, explainable rule engine. Each rule contains patterns, a severity, a probable cause, and corrective actions. Matching rules are ordered by severity, and the strongest match becomes the primary diagnosis.

This deliberate design makes the project easy to understand and extend. A production version could replace or augment the rule engine with an LLM, embeddings, or an observability platform.

## Quick start

Requires Node.js 20 or newer.

```bash
npm run demo
```

Example output:

```text
AI LOG ANALYZER
──────────────────────────────────────────────────────────

SEVERITY       CRITICAL
LOG SUMMARY    4 lines · 2 errors · 0 warnings

PROBABLE CAUSE
The application cannot reach the database or the connection pool is exhausted.

DETECTED SIGNALS
  - database-timeout (2 matches)
  - service-unavailable (1 match)
  - application-error (2 matches)

RECOMMENDED ACTIONS
  1. Check database health and network connectivity.
  2. Inspect active connections and slow queries.
  3. Verify connection-pool limits and credentials.
```

## Analyze your logs

Pass a file:

```bash
node src/cli.js path/to/application.log
```

Or pipe logs from another command:

```bash
cat application.log | node src/cli.js
```

Request JSON for scripts and automation:

```bash
node src/cli.js application.log --json
```

## Test

```bash
npm test
npm run check
```

## Add a detection rule

Add an object to the `rules` array in `src/analyzer.js`:

```js
{
  id: "your-error",
  severity: "high",
  patterns: [/your error pattern/i],
  cause: "A short explanation of the problem.",
  actions: ["First troubleshooting step.", "Second troubleshooting step."]
}
```

## Skills demonstrated

- JavaScript and Node.js
- Command-line application development
- Pattern matching and classification
- Error handling and input validation
- File and standard-input processing
- Automated tests
- GitHub Actions

## License

MIT
