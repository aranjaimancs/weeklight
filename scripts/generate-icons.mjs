import { readFile, mkdir } from "node:fs/promises";
import sharp from "sharp";

await mkdir("public/icons", { recursive: true });
const icon = await readFile("public/icon.svg");
const maskable = await readFile("public/icon-maskable.svg");

await Promise.all([
  sharp(icon).resize(192, 192).png().toFile("public/icons/icon-192.png"),
  sharp(icon).resize(512, 512).png().toFile("public/icons/icon-512.png"),
  sharp(icon).resize(180, 180).png().toFile("public/icons/apple-touch-icon.png"),
  sharp(maskable).resize(512, 512).png().toFile("public/icons/icon-maskable-512.png"),
]);

console.log("Generated Weeklight PWA icons.");
