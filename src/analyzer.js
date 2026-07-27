const rules = [
  {
    id: "database-timeout",
    severity: "critical",
    patterns: [/database.*tim(?:e|ed) ?out/i, /connection pool exhausted/i, /ECONNREFUSED.*(?:5432|3306)/i],
    cause: "The application cannot reach the database or the connection pool is exhausted.",
    actions: ["Check database health and network connectivity.", "Inspect active connections and slow queries.", "Verify connection-pool limits and credentials."]
  },
  {
    id: "memory-pressure",
    severity: "critical",
    patterns: [/out of memory/i, /heap limit/i, /OOMKilled/i],
    cause: "The process exhausted its available memory.",
    actions: ["Inspect memory usage and recent traffic changes.", "Capture a heap profile.", "Increase the memory limit only after checking for leaks."]
  },
  {
    id: "authentication-failure",
    severity: "high",
    patterns: [/\b401\b/, /unauthorized/i, /invalid (?:token|credentials)/i],
    cause: "A request failed authentication because its credentials or token were rejected.",
    actions: ["Verify that the token has not expired.", "Check the configured issuer, audience, and signing key.", "Confirm the calling service uses the correct secret."]
  },
  {
    id: "service-unavailable",
    severity: "high",
    patterns: [/\b503\b/, /service unavailable/i, /connection refused/i],
    cause: "A dependency or application instance is unavailable.",
    actions: ["Check service health and recent deployments.", "Inspect instance or pod readiness.", "Confirm DNS and network routes."]
  },
  {
    id: "slow-request",
    severity: "medium",
    patterns: [/slow request/i, /duration=(?:[2-9]\d{3,}|\d{5,})ms/i, /latency.*(?:[2-9]\d{3,}|\d{5,})/i],
    cause: "One or more requests are taking significantly longer than expected.",
    actions: ["Identify the slow endpoint or dependency.", "Compare p95 latency with the normal baseline.", "Inspect traces and database query duration."]
  },
  {
    id: "application-error",
    severity: "medium",
    patterns: [/\bERROR\b/, /exception/i, /stack trace/i],
    cause: "The application emitted an unclassified error.",
    actions: ["Read the surrounding log lines for context.", "Find the first error in the request chain.", "Reproduce the request in a safe environment."]
  },
  {
    id: "warning",
    severity: "low",
    patterns: [/\bWARN(?:ING)?\b/i, /deprecated/i],
    cause: "The application reported a warning that may require attention.",
    actions: ["Review the warning context.", "Track repeated warnings over time.", "Schedule cleanup if the warning is not urgent."]
  }
];

const severityScore = { critical: 4, high: 3, medium: 2, low: 1, healthy: 0 };

export function analyzeLogs(input) {
  const text = String(input || "").trim();
  if (!text) throw new Error("Paste at least one log line.");
  if (text.length > 100_000) throw new Error("Logs must be smaller than 100 KB.");

  const lines = text.split(/\r?\n/).filter(Boolean);
  const matches = rules
    .map(rule => {
      const matchedLines = lines.filter(line => rule.patterns.some(pattern => pattern.test(line)));
      return matchedLines.length ? { ...rule, matchedLines } : null;
    })
    .filter(Boolean)
    .sort((a, b) => severityScore[b.severity] - severityScore[a.severity]);

  const primary = matches[0] || {
    id: "healthy",
    severity: "healthy",
    cause: "No known error pattern was detected.",
    actions: ["Continue monitoring the application.", "Add a detection rule if this log represents a known issue."],
    matchedLines: []
  };

  return {
    severity: primary.severity,
    probableCause: primary.cause,
    recommendedActions: primary.actions,
    detectedPatterns: matches.map(({ id, severity, matchedLines }) => ({ id, severity, occurrences: matchedLines.length })),
    summary: {
      totalLines: lines.length,
      errorLines: lines.filter(line => /\b(ERROR|FATAL|CRITICAL)\b/i.test(line)).length,
      warningLines: lines.filter(line => /\bWARN(?:ING)?\b/i.test(line)).length
    }
  };
}

export const samples = {
  database: `2026-07-26T18:10:01Z INFO request started path=/checkout
2026-07-26T18:10:06Z ERROR database timeout after 5000ms
2026-07-26T18:10:06Z ERROR connection pool exhausted active=50 max=50
2026-07-26T18:10:06Z INFO request completed status=503`,
  memory: `2026-07-26T18:20:10Z INFO worker processing batch=8000
2026-07-26T18:20:12Z WARN heap usage reached 94%
2026-07-26T18:20:14Z FATAL JavaScript heap limit reached: out of memory`,
  authentication: `2026-07-26T18:30:01Z INFO request path=/api/profile
2026-07-26T18:30:01Z ERROR status=401 unauthorized: invalid token
2026-07-26T18:30:01Z INFO request completed duration=12ms`
};
