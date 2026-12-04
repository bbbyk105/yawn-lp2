import { existsSync } from "node:fs";
import { join } from "node:path";
import { pathToRegexp } from "next/dist/compiled/path-to-regexp";
import { describe, expect, it } from "vitest";
import { shopRedirects, shopRedirectUrl } from "./redirect-to-shop";

describe("shopRedirectUrl（hinokifragrance.com → yawnnap.shop）", () => {
  it("トップは yawnnap.shop のトップへ（LP の欄はトップの富士ヒノキの章に入れた）", () => {
    expect(shopRedirectUrl("/")).toBe("https://www.yawnnap.shop/");
  });

  it("ブログは同じパスのまま移す（記事・ページ送り・カテゴリ）", () => {
    expect(shopRedirectUrl("/blog")).toBe("https://www.yawnnap.shop/blog");
    expect(shopRedirectUrl("/blog/fuji-hinoki-souvenir")).toBe(
      "https://www.yawnnap.shop/blog/fuji-hinoki-souvenir",
    );
    expect(shopRedirectUrl("/blog/page/2")).toBe(
      "https://www.yawnnap.shop/blog/page/2",
    );
    expect(shopRedirectUrl("/blog/category/aroma/page/3")).toBe(
      "https://www.yawnnap.shop/blog/category/aroma/page/3",
    );
  });

  it("プライバシーポリシーと特商法は yawnnap.shop の法的情報のページへ", () => {
    expect(shopRedirectUrl("/privacy")).toBe(
      "https://www.yawnnap.shop/legal/privacy-policy",
    );
    expect(shopRedirectUrl("/terms")).toBe(
      "https://www.yawnnap.shop/legal/tokushoho",
    );
  });

  it("お問い合わせ・画像・それ以外のパスは同じパスへ", () => {
    expect(shopRedirectUrl("/contact")).toBe(
      "https://www.yawnnap.shop/contact",
    );
    expect(shopRedirectUrl("/images/og-image.jpg")).toBe(
      "https://www.yawnnap.shop/images/og-image.jpg",
    );
  });

  it("クエリ文字列は引き継ぐ", () => {
    expect(shopRedirectUrl("/blog", "?utm_source=instagram")).toBe(
      "https://www.yawnnap.shop/blog?utm_source=instagram",
    );
  });

  it("Search Console の所有権確認ファイルは転送しない", () => {
    expect(shopRedirectUrl("/google948150ecd9906715.html")).toBeNull();
  });
});

// 転送は next.config.ts の redirects で行う（Vercel の振り分けで済み、関数が動かない）。
// proxy.ts で転送していたころは、画像や JS を含む全リクエストで関数が動き、Vercel の CPU を使っていた
describe("shopRedirects（next.config.ts の redirects）", () => {
  /** Next.js と同じ path-to-regexp で、上から順に規則を当てる */
  function resolve(pathname: string, search = "") {
    for (const rule of shopRedirects()) {
      const keys: { name: string | number }[] = [];
      const re = pathToRegexp(rule.source, keys, { strict: true, sensitive: false, delimiter: "/" });
      const m = re.exec(pathname);
      if (!m) continue;
      const params = Object.fromEntries(keys.map((k, i) => [String(k.name), m[i + 1] ?? ""]));
      const destination = rule.destination.replace(/:(\w+)/g, (_, name: string) => params[name] ?? "");
      return { destination: `${destination}${search}`, statusCode: rule.statusCode };
    }
    return null;
  }

  it.each([
    ["/", ""],
    ["/blog", ""],
    ["/blog/fuji-hinoki-souvenir", ""],
    ["/blog/page/2", ""],
    ["/blog/category/aroma/page/3", ""],
    ["/privacy", ""],
    ["/terms", ""],
    ["/contact", ""],
    ["/images/og-image.jpg", ""],
    ["/blog", "?utm_source=instagram"],
  ])("%s%s は shopRedirectUrl と同じ先へ 301", (pathname, search) => {
    expect(resolve(pathname, search)).toEqual({
      destination: shopRedirectUrl(pathname, search),
      statusCode: 301,
    });
  });

  it("Search Console の所有権確認ファイルは転送しない", () => {
    expect(resolve("/google948150ecd9906715.html")).toBeNull();
  });

  it("next.config.ts の redirects に入っている", async () => {
    const config = (await import("../next.config")).default;
    expect(await config.redirects?.()).toEqual(shopRedirects());
  });

  it("proxy.ts（全リクエストで関数が動く）を置かない", () => {
    expect(existsSync(join(__dirname, "..", "proxy.ts"))).toBe(false);
  });
});
