import { describe, expect, it } from "vitest";
import { groupCardsByCompany } from "@/lib/cards";

describe("Home company groups", () => {
  it("shows each company once with every role and its own card key", () => {
    const groups = groupCardsByCompany([
      { company: "Sample Co A", role: "Analyst", key: "sample co a|analyst", newest: "2026-12-01", answers: 2 },
      { company: " sample co a ", role: "Marketing", key: "sample co a|marketing", newest: "2026-11-01", answers: 1 },
      { company: "Sample Co B", role: "Marketing", key: "sample co b|marketing", newest: "2025-05-01", answers: 1 },
    ]);
    expect(groups).toHaveLength(2);
    expect(groups[0]?.roles.map((c) => [c.role, c.key, c.answers])).toEqual([
      ["Analyst", "sample co a|analyst", 2], ["Marketing", "sample co a|marketing", 1],
    ]);
    expect(groups[1]?.roles[0]?.key).toBe("sample co b|marketing");
  });
  it("keeps companies and their roles newest first without changing source cards", () => {
    const cards = [
      { company: "A", newest: "2026-01-01" },
      { company: "B", newest: "2026-12-01" },
      { company: "A", newest: "2026-11-01" },
    ];
    const groups = groupCardsByCompany(cards);
    expect(groups.map((g) => g.company)).toEqual(["B", "A"]);
    expect(groups[1]?.roles.map((c) => c.newest)).toEqual(["2026-11-01", "2026-01-01"]);
    expect(cards[0]?.newest).toBe("2026-01-01");
  });
});