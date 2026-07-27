const $ = id => document.getElementById(id);
let samples = {};

fetch("/api/samples").then(response => response.json()).then(data => { samples = data; });
document.querySelectorAll("[data-sample]").forEach(button => {
  button.onclick = () => {
    $("logs").value = samples[button.dataset.sample] || "";
    updateLineCount();
  };
});
function updateLineCount() {
  const value = $("logs").value.trim();
  $("lineCount").textContent = `${value ? value.split(/\r?\n/).length : 0} lines`;
}
$("logs").addEventListener("input", updateLineCount);
$("clear").onclick = () => {
  $("logs").value = "";
  updateLineCount();
  $("result").hidden = true;
  $("empty").hidden = false;
  $("severity").textContent = "NO ANALYSIS";
  $("severity").className = "badge neutral";
};
$("analyze").onclick = async () => {
  try {
    const response = await fetch("/api/analyze", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ logs: $("logs").value })
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error);
    $("empty").hidden = true;
    $("result").hidden = false;
    $("severity").textContent = data.severity.toUpperCase();
    $("severity").className = `badge ${data.severity}`;
    $("cause").textContent = data.probableCause;
    $("stats").innerHTML = [
      ["TOTAL LINES", data.summary.totalLines],
      ["ERRORS", data.summary.errorLines],
      ["WARNINGS", data.summary.warningLines]
    ].map(([label, value]) => `<div>${label}<b>${value}</b></div>`).join("");
    $("actions").innerHTML = data.recommendedActions.map(action => {
      const li = document.createElement("li");
      li.textContent = action;
      return li.outerHTML;
    }).join("");
    $("patterns").innerHTML = data.detectedPatterns.length
      ? data.detectedPatterns.map(pattern => `<span class="pattern">${pattern.id} × ${pattern.occurrences}</span>`).join("")
      : `<span class="pattern">no-known-errors</span>`;
  } catch (error) { alert(error.message); }
};
