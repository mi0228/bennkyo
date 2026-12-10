export const ROLES = ["admin", "user"] as const;
export type Role = (typeof ROLES)[number];

export function toRole(value: unknown): Role {
  return value === "admin" ? "admin" : "user";
}
