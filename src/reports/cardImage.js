import { hostname } from "../content/site.js";
// Loaded only when the user requests a shareable image.
function wrapped(ctx, text, x, y, width, lineHeight, maxLines = 5) {
  let line = "",
    lines = 0;
  for (const word of String(text).split(/\s+/)) {
    const next = line ? `${line} ${word}` : word;
    if (ctx.measureText(next).width > width && line) {
      ctx.fillText(line, x, y);
      y += lineHeight;
      lines++;
      line = word;
      if (lines >= maxLines - 1) {
        ctx.fillText("…", x, y);
        return y + lineHeight;
      }
    } else line = next;
  }
  if (line) {
    ctx.fillText(line, x, y);
    y += lineHeight;
  }
  return y;
}
export async function makeCard({ title, metrics, time, t }) {
  const canvas = document.createElement("canvas");
  canvas.width = 1000;
  canvas.height = 850 + metrics.length * 190;
  const c = canvas.getContext("2d");
  if (!c) throw new Error("Image export is unavailable in this browser.");
  c.fillStyle = "#0b0f14";
  c.fillRect(0, 0, canvas.width, canvas.height);
  c.fillStyle = "#14222b";
  c.fillRect(40, 40, 920, canvas.height - 80);
  // The same public SVG is used in the header and footer. Export still works
  // when the image cannot be decoded (for example on a restricted browser).
  let brandX = 80;
  try {
    const mark = document.createElement("img");
    mark.src = "/tradephal-mark.svg";
    await mark.decode();
    c.drawImage(mark, 80, 76, 80, 80);
    brandX = 178;
  } catch {
    // Keep the text wordmark as a fallback.
  }
  c.font = "bold 65px system-ui, sans-serif";
  c.fillStyle = "#f5f8fa";
  c.fillText("Trade", brandX, 145);
  const w = c.measureText("Trade").width;
  c.fillStyle = "#13d18a";
  c.fillText("Phal", brandX + w, 145);
  c.font = "bold 43px system-ui, sans-serif";
  let y = wrapped(c, title, 80, 240, 840, 55, 3) + 22;
  for (const [label, value] of metrics) {
    c.font = "30px system-ui, sans-serif";
    c.fillStyle = "#becbd3";
    y = wrapped(c, label, 80, y, 840, 37, 2);
    c.font = "bold 49px system-ui, sans-serif";
    c.fillStyle = /^(₹-|-₹)/.test(String(value)) ? "#ff9c9c" : "#6ee7b7";
    y = wrapped(c, value, 80, y + 15, 840, 58, 2) + 25;
  }
  c.font = "28px system-ui, sans-serif";
  c.fillStyle = "#becbd3";
  y = Math.max(y + 30, canvas.height - 230);
  y = wrapped(c, t("Estimate. Not investment advice."), 80, y, 840, 36, 3);
  c.font = "24px system-ui, sans-serif";
  c.fillText(time.label, 80, y + 20);
  c.fillText(hostname, 80, y + 60);
  return new Promise((resolve, reject) =>
    canvas.toBlob(
      (blob) =>
        blob
          ? resolve(blob)
          : reject(new Error("Image export is unavailable in this browser.")),
      "image/png",
    ),
  );
}
