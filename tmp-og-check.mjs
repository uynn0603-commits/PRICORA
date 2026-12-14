import { writeFileSync, readFileSync } from "fs";

async function fetchPage(name, url) {
  const res = await fetch(url, { redirect: "follow" });
  const html = await res.text();
  writeFileSync(name, html);
  const metas = [...html.matchAll(/<meta[^>]+>/gi)].map((m) => m[0]);
  const og = metas.filter((m) => /og:|twitter:/i.test(m));
  console.log("===", name, "status", res.status, "len", html.length);
  for (const tag of og) console.log(tag);
  if (!og.length) console.log("no og/twitter meta");
}

await fetchPage("og-trai.html", "https://pricora-virid.vercel.app/i/xuan-thao-studio/van-huy-thi-thuyen?nha=trai");
await fetchPage("og-gai.html", "https://pricora-virid.vercel.app/i/xuan-thao-studio/van-huy-thi-thuyen?nha=gai");
