import { describe, expect, it } from "vitest";
import { buildMemberWhere, hasCondition, parseSearchParams, toSearchQuery } from "@/lib/search";

describe("buildMemberWhere", () => {
  it("条件なしは空のwhere（全件）", () => {
    expect(buildMemberWhere({ skillIds: [] })).toEqual({});
  });
  it("事業部・キーワード・スキルをANDで結合し、スキルはOR(some/in)", () => {
    expect(buildMemberWhere({ divisionId: "d1", keyword: "営業", skillIds: ["s1", "s2"] })).toEqual({
      AND: [
        { divisionId: "d1" },
        { responsibilities: { contains: "営業" } },
        { skills: { some: { id: { in: ["s1", "s2"] } } } },
      ],
    });
  });
});

describe("parseSearchParams", () => {
  it("URLクエリを解釈する", () => {
    const p = parseSearchParams({ page: "2", division: "d1", keyword: " 開発 ", skills: ["s1", "s2"] });
    expect(p).toEqual({ page: 2, divisionId: "d1", keyword: "開発", skillIds: ["s1", "s2"] });
    expect(hasCondition(p)).toBe(true);
  });
  it("不正なページ番号は1", () => {
    expect(parseSearchParams({ page: "abc" }).page).toBe(1);
    expect(parseSearchParams({ page: "-3" }).page).toBe(1);
    expect(hasCondition(parseSearchParams({}))).toBe(false);
  });
});

describe("toSearchQuery", () => {
  it("検索条件を維持したままページを付ける", () => {
    expect(toSearchQuery({ divisionId: "d1", skillIds: ["s1", "s2"], page: 3 })).toBe("?division=d1&skills=s1&skills=s2&page=3");
    expect(toSearchQuery({ skillIds: [], page: 1 })).toBe("");
  });
});
