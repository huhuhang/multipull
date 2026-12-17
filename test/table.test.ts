import { describe, expect, it } from "vitest";

import { renderTable } from "../src/table.js";
import type { RepoResult } from "../src/types.js";

function row(category: RepoResult["category"], result: string): RepoResult {
  return {
    repo: { path: "/tmp/repo", label: "repo" },
    branch: "main",
    upstream: "origin/main",
    result,
    category
  };
}

describe("renderTable", () => {
  it("hides only OK current rows", () => {
    const table = renderTable([
      row("ok", "OK current"),
      row("ok", "OK updated"),
      row("ok", "OK updated (switched -> main)"),
      row("dry", "READY pull"),
      row("dry", "READY parked -> main"),
      row("skip", "SKIP dirty"),
      row("fail", "FAIL pull")
    ], { color: false });

    expect(table).toMatch(/Repo\s+Branch\s+Upstream\s+Result/);
    expect(table).toMatch(/repo\s+main\s+origin\/main\s+OK updated/);
    expect(table).toContain("OK updated (switched -> main)");
    expect(table).toContain("READY pull");
    expect(table).toContain("READY parked -> main");
    expect(table).toContain("SKIP dirty");
    expect(table).toContain("FAIL pull");
    expect(table).not.toContain("OK current");
  });

  it("omits the entire table when all repositories are current", () => {
    expect(renderTable([row("ok", "OK current"), row("ok", "OK current (parked -> main)")])).toBe("");
  });

  it("colors only the structural and result cells", () => {
    const table = renderTable(
      [row("ok", "OK updated"), row("dry", "READY pull"), row("skip", "SKIP dirty"), row("fail", "FAIL pull")],
      { color: true }
    );

    expect(table).toContain("\u001b[1mRepo");
    expect(table).toContain("\u001b[32mOK updated");
    expect(table).toContain("\u001b[36mREADY pull");
    expect(table).toContain("\u001b[33mSKIP dirty");
    expect(table).toContain("\u001b[31mFAIL pull");
    expect(table).toMatch(/repo\s+main\s+origin\/main/);
  });
});
