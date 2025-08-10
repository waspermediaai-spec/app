import type { Application, Request, Response } from "express";
import { runwaySubmitTextToVideo, runwayPollJob } from "../providers/runway";

// Simple in-memory spend per workspace. Replace with DB later.
const spendPerWs = new Map<string, number>();

function getWsId(req: Request): string {
  // Adapt to your auth: we try a few safe places and default to "demo"
  return (req as any).user?.workspace_id
      || (req as any).user?.workspaceId
      || (req.headers["x-workspace-id"] as string)
      || "demo";
}

const RATE = parseInt(process.env.RUNWAY_RATE_EUROCENTS_PER_SEC || "12", 10);      // cents per second
const INCLUDED = parseInt(process.env.RUNWAY_INCLUDED_EUROCENTS || "300", 10);     // cents total included

export function mountRunwayVideo(app: Application) {
  // Balance endpoint (for the UI)
  app.get("/api/video/runway/balance", (req: Request, res: Response) => {
    const ws = getWsId(req);
    const spent = spendPerWs.get(ws) || 0;
    const remaining = Math.max(0, INCLUDED - spent);
    res.json({ eurocents_remaining: remaining, eurocents_rate_per_sec: RATE });
  });

  // Submit a generation job
  app.post("/api/video/runway/jobs", async (req: Request, res: Response) => {
    try {
      const ws = getWsId(req);
      const { prompt, seconds } = req.body as { prompt: string; seconds: 6|8 };

      if (!prompt || ![6,8].includes(seconds as any)) {
        return res.status(400).json({ error: "Bad input. Provide {prompt, seconds: 6|8}." });
      }

      const estimate = RATE * seconds;
      const spent = spendPerWs.get(ws) || 0;
      const remaining = INCLUDED - spent;
      if (estimate > remaining) {
        return res.status(402).json({ error: "Insufficient included credit for this job", estimate_eurocents: estimate, eurocents_remaining: remaining });
      }

      const job = await runwaySubmitTextToVideo({ prompt, seconds });
      // Reserve estimate (optimistic). You could move this to "succeeded" if preferred.
      spendPerWs.set(ws, spent + estimate);

      res.json({ id: job.id, estimate_eurocents: estimate, eurocents_remaining_after: Math.max(0, remaining - estimate) });
    } catch (e: any) {
      const code = e.status || 500;
      res.status(code).json({ error: e.message || "Runway submit failed" });
    }
  });

  // Poll a job
  app.get("/api/video/runway/jobs/:id", async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const info = await runwayPollJob(id);
      res.json(info);
    } catch (e: any) {
      res.status(e.status || 500).json({ error: e.message || "Runway poll failed" });
    }
  });
}