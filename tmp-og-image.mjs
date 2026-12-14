const url =
  "https://pricora-virid.vercel.app/api/media/file/studios/std_CcNrrCsAuCCx/invitations/share-og_gXLakLACGkY9.jpg";

const res = await fetch(url, { redirect: "manual" });
console.log("status", res.status);
console.log("location", res.headers.get("location"));
console.log("content-type", res.headers.get("content-type"));
console.log("cache-control", res.headers.get("cache-control"));

if (res.status >= 300 && res.status < 400) {
  const loc = res.headers.get("location");
  const follow = await fetch(loc, { redirect: "follow" });
  const buf = Buffer.from(await follow.arrayBuffer());
  console.log("follow status", follow.status);
  console.log("follow type", follow.headers.get("content-type"));
  console.log("bytes", buf.length);
  console.log("magic", buf.subarray(0, 3).toString("hex"));
  // JPEG SOI is ffd8ff; also read dimensions from SOF if possible
  if (buf[0] === 0xff && buf[1] === 0xd8) {
    let i = 2;
    while (i < buf.length - 9) {
      if (buf[i] !== 0xff) {
        i++;
        continue;
      }
      const marker = buf[i + 1];
      if (marker === 0xc0 || marker === 0xc2) {
        const height = buf.readUInt16BE(i + 5);
        const width = buf.readUInt16BE(i + 7);
        console.log("jpeg size", width, "x", height);
        break;
      }
      const len = buf.readUInt16BE(i + 2);
      i += 2 + len;
    }
  }
} else {
  const text = await res.text();
  console.log("body", text.slice(0, 300));
}
