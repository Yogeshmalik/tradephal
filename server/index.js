import { origin } from "../src/content/site.js";
import express from "express";
import { MAX_REQUEST_BYTES } from "./calculators/requestBody.js";
import { handleCalculation } from "./calculators/request.js";

const app = express();
app.disable("x-powered-by");
// Vite proxies same-origin /api requests. Do not expose unrestricted CORS.
app.use("/api", (_req, res, next) => {
  res.setHeader("Cache-Control", "no-store");
  next();
});
app.use(express.json({ limit: MAX_REQUEST_BYTES }));
app.get("/api/health", (_req, res) =>
  res.json({ success: true, data: { status: "ok" } }),
);
// Read public aggregates only. Never forward local headers, IDs or request bodies.
app.get("/api/visitors", async (req, res) => {
  const query = req.query.view === "locations" ? "?view=locations" : "";
  try {
    const result = await globalThis.fetch(origin + "/api/visitors" + query, {
      redirect: "error",
      signal: globalThis.AbortSignal.timeout(5000),
    });
    if (result.status !== 200) return res.status(503).end();
    const data = await result.json();
    if (!Number.isSafeInteger(data.total) || data.total < 0)
      return res.status(503).end();
    return res.json(query ? data : { total: data.total });
  } catch {
    return res.status(503).end();
  }
});
app.all("/api/calculations/:calculation", (req, res) =>
  handleCalculation(req, res, req.params.calculation),
);
app.use((_req, res) =>
  res.status(404).json({
    success: false,
    error: { code: "NOT_FOUND", message: "Endpoint not found." },
  }),
);
app.use((error, _req, res, next) => {
  if (res.headersSent) return next(error);
  const oversized = error.type === "entity.too.large";
  return res.status(oversized ? 413 : 400).json({
    success: false,
    error: {
      code: "INVALID_REQUEST",
      message: oversized
        ? "The request is too large."
        : "The request could not be read. Send valid JSON.",
    },
  });
});
app.listen(process.env.PORT || 3001, () =>
  console.log("Calculation API listening on 3001"),
);
