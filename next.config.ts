import type { NextConfig } from "next";
import { shopRedirects } from "./lib/redirect-to-shop";

const nextConfig: NextConfig = {
  // hinokifragrance.com は yawnnap.shop に統合した。全ページを 301 で転送する（評価を引き継ぐため恒久的な転送）
  async redirects() {
    return shopRedirects();
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.microcms-assets.io",
        port: "",
        pathname: "/**",
      },
    ],
  },
};

export default nextConfig;
