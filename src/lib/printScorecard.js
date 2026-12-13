// A scorecard on a sheet of its own, for the browser to print or save as a PDF
// (the print dialog's "Save as PDF"). Opened from a click, so it is never blocked.
import { START_SCORE, legName, legEnds } from "@/data/scoring";
import { scoreSummary } from "@/lib/scoreKeeper";

const esc = (t) => String(t ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

function clock(minutes) {
  if (minutes == null || Number.isNaN(minutes)) return "--:--";
  const total = ((Math.round(minutes) % 1440) + 1440) % 1440;
  return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
}

export function printScorecard({ direction = "west", score, history = [], name = "", at = new Date(), finished = false }) {
  const ends = legEnds(direction);
  const summary = scoreSummary(history)
    .map(([k, v]) => `<tr><th>${esc(k)}</th><td>${esc(v)}</td></tr>`)
    .join("");
  const rows = history
    .map(
      (e) =>
        `<tr><td>${clock(e.clockMinutes)}</td><td>${e.mp != null ? Number(e.mp).toFixed(2) : ""}</td><td class="ev">${esc(e.label)}</td>` +
        `<td class="n ${e.points > 0 ? "plus" : "minus"}">${e.points > 0 ? "+" : ""}${e.points}</td><td class="n">${e.total}</td></tr>`
    )
    .join("");
  const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Addison Branch scorecard</title>
<style>
body{font-family:Georgia,serif;color:#2e251e;margin:32px;max-width:760px}
h1{font-size:18px;text-transform:uppercase;letter-spacing:.12em;text-align:center;margin:0}
h2{font-size:14px;text-align:center;font-weight:normal;font-style:italic;margin:4px 0 16px}
.score{text-align:center;font-size:28px;font-weight:bold;margin:8px 0 16px}
table{border-collapse:collapse;width:100%;font-size:12px}
td,th{padding:3px 6px;border-bottom:1px solid #ccc;text-align:left;white-space:nowrap}
td.ev{white-space:normal}
.n{text-align:right}.plus{color:#1e4d2b;font-weight:bold}.minus{color:#8a1c1c;font-weight:bold}
.summary{width:auto;margin:0 auto 18px}.summary th{padding-right:18px}
@media print{button{display:none}}
</style></head><body>
<button onclick="window.print()" style="float:right">Print or save as PDF</button>
<h1>Rutland Railroad · Addison Branch</h1>
<h2>${finished ? "Final scorecard" : "Running scorecard"} · ${esc(legName(direction))}, ${esc(ends.from)} to ${esc(ends.to)}${name ? ` · ${esc(name)}` : ""} · ${esc(at.toLocaleString())}</h2>
<div class="score">Score ${esc(score)} <span style="font-size:13px;font-weight:normal">(opened at ${START_SCORE})</span></div>
${summary ? `<table class="summary">${summary}</table>` : ""}
<table><thead><tr><th>Time</th><th>MP</th><th>Event</th><th class="n">Pts</th><th class="n">Total</th></tr></thead><tbody>${rows || `<tr><td colspan="5">No point events.</td></tr>`}</tbody></table>
</body></html>`;
  const w = window.open("", "_blank");
  if (!w) return false;
  w.document.open();
  w.document.write(html);
  w.document.close();
  w.focus();
  setTimeout(() => w.print(), 300);
  return true;
}
