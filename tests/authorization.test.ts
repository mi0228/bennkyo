import { describe, expect, it } from "vitest";
import { canCreateProfile, canDeleteProfile, canEditProfile, canManageMaster, getEditPolicy, isAdmin } from "@/lib/authorization";

const admin = { id: "a", role: "admin" as const };
const owner = { id: "u1", role: "user" as const };
const other = { id: "u2", role: "user" as const };
const profile = { ownerUserId: "u1" };
const unowned = { ownerUserId: null };

describe("getEditPolicy", () => {
  it("未設定・不正値は all にフォールバック", () => {
    expect(getEditPolicy(undefined)).toBe("all");
    expect(getEditPolicy("xxx")).toBe("all");
    expect(getEditPolicy("admin_only")).toBe("admin_only");
  });
});

describe("canEditProfile / canDeleteProfile", () => {
  it("未ログインは常に不可", () => {
    for (const p of ["all", "owner_or_admin", "admin_only"] as const) expect(canEditProfile(null, profile, p)).toBe(false);
  });
  it("all: ログイン済みなら誰でも可", () => {
    expect(canEditProfile(other, profile, "all")).toBe(true);
  });
  it("owner_or_admin: 本人と管理者のみ", () => {
    expect(canEditProfile(owner, profile, "owner_or_admin")).toBe(true);
    expect(canEditProfile(other, profile, "owner_or_admin")).toBe(false);
    expect(canEditProfile(other, unowned, "owner_or_admin")).toBe(false);
    expect(canEditProfile(admin, unowned, "owner_or_admin")).toBe(true);
  });
  it("admin_only: 管理者のみ", () => {
    expect(canEditProfile(owner, profile, "admin_only")).toBe(false);
    expect(canEditProfile(admin, profile, "admin_only")).toBe(true);
  });
  it("削除は編集と同じ判定", () => {
    expect(canDeleteProfile(other, profile, "owner_or_admin")).toBe(canEditProfile(other, profile, "owner_or_admin"));
  });
});

describe("その他の権限", () => {
  it("新規登録はログイン済みなら誰でも", () => {
    expect(canCreateProfile(other)).toBe(true);
    expect(canCreateProfile(null)).toBe(false);
  });
  it("マスタ管理は管理者のみ", () => {
    expect(canManageMaster(admin)).toBe(true);
    expect(canManageMaster(owner)).toBe(false);
    expect(isAdmin(null)).toBe(false);
  });
});
