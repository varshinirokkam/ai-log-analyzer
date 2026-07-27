# AI Log Analyzer

A simple, beginner-friendly application that turns raw application logs into a clear diagnosis and recommended next steps.

## Features

- Paste any application log text
- Detect database, memory, authentication, availability, and latency problems
- Assign a severity level
- Explain the probable cause
- Recommend practical troubleshooting steps
- Use built-in sample logs
- Keep all log processing local
- Run without third-party dependencies

## How it works

The analyzer uses a small, explainable rule engine. Each rule contains patterns, a severity, a probable cause, and corrective actions. Matching rules are ordered by severity, and the strongest match becomes the primary diagnosis.

This deliberate design makes the project easy to understand and extend. A production version could replace or augment the rule engine with an LLM, embeddings, or an observability platform.

## Run locally

Requires Node.js 20 or newer.

```bash
npm start
```

Open [http://localhost:3001](http://localhost:3001).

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
- REST API design
- Pattern matching and classification
- Error handling and input validation
- Responsive frontend development
- Automated tests
- GitHub Actions

## License

MIT
