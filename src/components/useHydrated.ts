"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/** クライアントでのハイドレーションが完了したら true（サーバー描画時は false） */
export function useHydrated(): boolean {
  return useSyncExternalStore(subscribe, () => true, () => false);
}
