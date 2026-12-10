/**
 * 権限判定ロジックを集約する唯一のモジュール（05_機能設計書「権限制御」）。
 * 画面・APIのどちらもここの関数だけを使って判定する。
 */
import type { Role } from "./roles";

export type EditPolicy = "all" | "owner_or_admin" | "admin_only";
export type Actor = { id: string; role: Role } | null;
export type ProfileOwnership = { ownerUserId: string | null };

const POLICIES: EditPolicy[] = ["all", "owner_or_admin", "admin_only"];

/** 環境変数 EDIT_POLICY を読む。未設定・不正値なら最も緩い "all" */
export function getEditPolicy(raw: string | undefined = process.env.EDIT_POLICY): EditPolicy {
  return POLICIES.includes(raw as EditPolicy) ? (raw as EditPolicy) : "all";
}

export function isAdmin(actor: Actor): boolean {
  return actor?.role === "admin";
}

/** 新規登録はログイン済みなら誰でも（EDIT_POLICY の対象外） */
export function canCreateProfile(actor: Actor): boolean {
  return actor !== null;
}

export function canEditProfile(actor: Actor, profile: ProfileOwnership, policy: EditPolicy = getEditPolicy()): boolean {
  if (!actor) return false;
  if (isAdmin(actor)) return true;
  switch (policy) {
    case "all":
      return true;
    case "owner_or_admin":
      return profile.ownerUserId !== null && profile.ownerUserId === actor.id;
    case "admin_only":
      return false;
  }
}

/** 削除は編集と同一ロジック */
export function canDeleteProfile(actor: Actor, profile: ProfileOwnership, policy: EditPolicy = getEditPolicy()): boolean {
  return canEditProfile(actor, profile, policy);
}

/** マスタ管理は常に管理者のみ */
export function canManageMaster(actor: Actor): boolean {
  return isAdmin(actor);
}
