// テスト（lib/redirect-to-shop.test.ts）で、Next.js が redirects の照合に使うものと同じ path-to-regexp を使うための型
declare module "next/dist/compiled/path-to-regexp" {
  export function pathToRegexp(
    path: string,
    keys?: { name: string | number }[],
    options?: { strict?: boolean; sensitive?: boolean; delimiter?: string },
  ): RegExp;
}
