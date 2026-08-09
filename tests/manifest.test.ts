import { describe, expect, it } from "vitest";
import manifest from "@/app/manifest";

describe("PWA manifest", () => {
  it("describes a standalone Weeklight app with installable icons", () => {
    const value = manifest();
    expect(value).toMatchObject({
      name: "Weeklight",
      short_name: "Weeklight",
      start_url: "/",
      display: "standalone",
      background_color: "#f8f5ef",
      theme_color: "#f8f5ef",
    });
    expect(value.icons).toEqual(expect.arrayContaining([
      expect.objectContaining({ src: "/icons/icon-192.png", sizes: "192x192" }),
      expect.objectContaining({ src: "/icons/icon-512.png", sizes: "512x512" }),
      expect.objectContaining({ src: "/icons/icon-maskable-512.png", purpose: "maskable" }),
    ]));
  });
});
