import fs from "fs";

import { SitemapStream, streamToPromise } from "sitemap";

const SITE_URL = process.env.SITE_URL || "https://adhdrapidcare.com";

const routes = ["/", "/about", "/contact"]; // add your routes here

const stream = new SitemapStream({ hostname: SITE_URL });

routes.forEach((path) => stream.write({ url: path, changefreq: "weekly" }));
stream.end();

const xml = await streamToPromise(stream).then((sm) => sm.toString());

fs.mkdirSync("public", { recursive: true });
fs.writeFileSync("public/sitemap.xml", xml);

console.log("✅ Sitemap generated!");