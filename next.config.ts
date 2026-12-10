import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // 顔写真アップロード（最大5MB）を multipart で受け付けるため余裕を持たせる
  experimental: {
    serverActions: { bodySizeLimit: "6mb" },
  },
};

export default nextConfig;
