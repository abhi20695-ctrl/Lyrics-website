import { copyFile, mkdir, readFile } from "node:fs/promises";

const root = new URL("../", import.meta.url);
const dist = new URL("dist/", root);
const pages = ["index.html", "site.css", "site.js"];
const source = (await Promise.all(pages.map(file => readFile(new URL(file, root), "utf8")))).join("\n");
const assets = [...new Set(source.match(/assets\/[a-z0-9_-]+\.(?:webp|png|jpg|mp3)/gi) ?? [])];
await mkdir(new URL("assets/", dist), { recursive: true });
const seo = ["robots.txt", "sitemap.xml"];
await Promise.all([...pages, ...seo, ...assets].map(file => copyFile(new URL(file, root), new URL(file, dist))));
console.log(`Prepared the site with ${assets.length} linked assets in dist/.`);
