import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import manifest from "@/app/manifest";
import { launchPath } from "@/lib/pwa/launch";

const root = join(__dirname, "..");
const pngSize = (file: string) => {
  const bytes = readFileSync(join(root, "public", file));
  return `${bytes.readUInt32BE(16)}x${bytes.readUInt32BE(20)}`;
};

describe("web app manifest", () => {
  const m = manifest();

  it("opens full screen at the launch address", () => {
    expect(m.display).toBe("standalone");
    expect(m.start_url).toBe("/launch");
    expect(m.scope).toBe("/");
    expect(m.name).toBe("Curiosity Lab");
  });

  it("has 192 and 512 icons plus a maskable icon, and every file exists at its stated size", () => {
    const icons = m.icons ?? [];
    expect(icons.map((i) => i.sizes)).toEqual(expect.arrayContaining(["192x192", "512x512"]));
    expect(icons.some((i) => i.purpose === "maskable")).toBe(true);
    for (const icon of icons) {
      expect(pngSize(icon.src.replace(/^\//, ""))).toBe(icon.sizes);
    }
    expect(pngSize("icons/apple-touch-icon.png")).toBe("180x180");
  });
});

describe("launchPath", () => {
  it("opens Today when a child is picked, otherwise the parent page", () => {
    expect(launchPath(true)).toBe("/today");
    expect(launchPath(false)).toBe("/parent");
  });
});

describe("service worker privacy rules", () => {
  const sw = readFileSync(join(root, "public", "sw.js"), "utf8");

  it("saves only the Today page for offline use", () => {
    expect(sw).toMatch(/const SAVED_PAGES = \["\/today"\];/);
  });

  it("never handles API calls or non-GET requests", () => {
    expect(sw).toContain('if (request.method !== "GET") return;');
    expect(sw).toContain('if (url.pathname.startsWith("/api/")) return;');
  });

  it("clears saved pages when the signed-out home or sign-in page loads", () => {
    expect(sw).toMatch(/const SIGNED_OUT_PAGES = \["\/", "\/sign-in"\];/);
    expect(sw).toContain("caches.delete(PAGES_CACHE)");
  });

  it("precaches the offline page, which exists", () => {
    expect(sw).toContain('"/offline.html"');
    expect(readFileSync(join(root, "public", "offline.html"), "utf8")).toContain("You're offline");
  });
});

describe("sign-out cleanup", () => {
  it("the page cache name matches between the service worker and ClearSavedPages", () => {
    const sw = readFileSync(join(root, "public", "sw.js"), "utf8");
    const clear = readFileSync(join(root, "components", "ClearSavedPages.tsx"), "utf8");
    const version = /const VERSION = "(v\d+)";/.exec(sw)?.[1];
    expect(clear).toContain(`"cl-pages-${version}"`);
  });
});
