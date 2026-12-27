// PatchPilot Web: real GitHub issue + code, in-browser reproduction,
// verified draft patch, Execution & Artifact Graph.
const REPO = "rez-crew/patchpilot-web-demo";
const API = `https://api.github.com/repos/${REPO}`;
export class App {
  static page = {
    version: 1, issue: null, code: null, repro: null, patch: null, steps: [],
    log(step, detail) { this.steps.push({ step, detail, at: new Date().toISOString() }); App.render(); },
    async fetchIssue() {
      const r = await fetch(`${API}/issues/1`, { headers: { Accept: "application/vnd.github+json" } });
      if (!r.ok) throw new Error(`GitHub issue fetch failed: HTTP ${r.status}`);
      const j = await r.json();
      this.issue = { id: `#${j.number}`, title: j.title, state: j.state, url: j.html_url, body: j.body };
      this.version++; this.log("issue", `${this.issue.id} ${this.issue.title} (${this.issue.state})`);
      return this.issue;
    },
    async fetchCode() {
      const r = await fetch(`https://raw.githubusercontent.com/${REPO}/main/checkout.js`);
      if (!r.ok) throw new Error(`GitHub code fetch failed: HTTP ${r.status}`);
      this.code = await r.text();
      this.version++; this.log("code", "checkout.js fetched live from GitHub main");
      return { file: "checkout.js", code: this.code, source: `https://github.com/${REPO}/blob/main/checkout.js` };
    },
    evalTotal(code, price, discount) {
      const m = code.match(/function\s+total\s*\([^)]*\)\s*\{[^}]*\}/);
      if (!m) throw new Error("total() not found in fetched code");
      return Function(`"use strict"; ${m[0]}; return total(${price}, ${discount});`)();
    },
    async runRepro() {
      if (!this.code) await this.fetchCode();
      const actual = this.evalTotal(this.code, 100, 10);
      this.repro = { ok: true, command: "total(100, 10) on live checkout.js from GitHub main",
        expected: 90, actual, reproduced: actual !== 90,
        rootCause: "checkout.js subtracts discount twice: price - discount - discount" };
      this.version++; this.log("repro", `expected 90, actual ${actual}, reproduced=${this.repro.reproduced}`);
      return { ...this.repro, version: this.version };
    },
    checkDraft() {
      if (!this.repro?.reproduced) return { ok: false, reason: "Run the reproduction first." };
      return { ok: true };
    },
    async draftPatch() {
      const check = this.checkDraft(); if (!check.ok) return check;
      const fixed = this.code.replace("price - discount - discount", "price - discount");
      const after = this.evalTotal(fixed, 100, 10);
      this.patch = { ok: after === 90, status: "draft (not merged, not deployed)",
        diff: "--- a/checkout.js\n+++ b/checkout.js\n-  return price - discount - discount;\n+  return price - discount;",
        verifiedBy: `reproduction total(100,10): ${this.repro.actual} before, ${after} after applying the diff in-browser` };
      this.version++; this.log("patch", `draft verified in-browser: total(100,10)=${after}`);
      return { ...this.patch, version: this.version };
    },
    getState() {
      return { version: this.version, repo: REPO, issue: this.issue, repro: this.repro,
        patch: this.patch, steps: this.steps,
        cannot: ["merge to main", "access private repositories", "deploy"] };
    },
  };
  static render() {
    if (typeof document === "undefined") return;
    const p = App.page, el = (id) => document.querySelector(id);
    if (el("#issue")) el("#issue").textContent = p.issue
      ? `${p.issue.id} ${p.issue.title} [${p.issue.state}]\n${p.issue.url}\n\n${p.issue.body}`
      : "Loading live issue from GitHub…";
    if (el("#code")) el("#code").textContent = p.code || "Loading checkout.js from GitHub…";
    if (el("#result")) el("#result").textContent = JSON.stringify({ repro: p.repro, patch: p.patch }, null, 2);
    if (el("#graph")) {
      const nodes = [["issue","Fetch issue"],["code","Fetch code"],["repro","Reproduce"],["patch","Draft patch"]];
      el("#graph").innerHTML = nodes.map(([k,label]) => {
        const done = p.steps.some((s) => s.step === k);
        return `<span class="node ${done ? "done" : ""}">${done ? "✓" : "○"} ${label}</span>`;
      }).join('<span class="arrow">→</span>');
    }
    if (el("#steps")) el("#steps").textContent = p.steps.map((s) => `${s.at} ${s.step}: ${s.detail}`).join("\n");
  }
}
if (typeof document !== "undefined") {
  App.render();
  App.page.fetchIssue().then(() => App.page.fetchCode()).catch((e) => {
    const i = document.querySelector("#issue"); if (i) i.textContent = `Could not load from GitHub: ${e.message}`;
  });
  document.querySelector("#run")?.addEventListener("click", () => App.page.runRepro());
  document.querySelector("#draft")?.addEventListener("click", () => App.page.draftPatch());
}
