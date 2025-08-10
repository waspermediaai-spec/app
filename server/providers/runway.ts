// Minimal Runway adapter (text->video). Update ENDPOINTS to match current docs once you have them.
// We keep this in ONE file so you can tweak without touching your app.

type SubmitInput = {
  prompt: string;
  seconds: 6 | 8;
  // Future: imageUrl?: string;
  // Future: style?: string;
};

type Job = { id: string };

const RUNWAY_BASE = process.env.RUNWAY_API_BASE ?? "https://api.runwayml.com/v1";
const ENDPOINTS = {
  submit: `${RUNWAY_BASE}/video/generations`,          // TODO: confirm path in Runway docs
  job: (id: string) => `${RUNWAY_BASE}/video/generations/${id}`, // TODO: confirm path
};

function assertKey() {
  if (!process.env.RUNWAY_API_KEY) {
    const e = new Error("RUNWAY_API_KEY not set");
    (e as any).status = 501;
    throw e;
  }
}

export async function runwaySubmitTextToVideo(input: SubmitInput): Promise<Job> {
  assertKey();
  // NOTE: adjust payload keys to what Runway expects.
  const payload = {
    prompt: input.prompt,
    duration: input.seconds, // or "duration_seconds": input.seconds
    // seed, guidance, ratio, etc...
  };

  const res = await fetch(ENDPOINTS.submit, {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${process.env.RUNWAY_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const text = await res.text();
    const e = new Error(`Runway submit failed: ${res.status} ${text}`);
    (e as any).status = res.status;
    throw e;
  }

  const data = await res.json() as { id: string };
  return { id: data.id };
}

export async function runwayPollJob(id: string): Promise<{
  status: "queued"|"running"|"succeeded"|"failed";
  url?: string;
  error?: string;
}> {
  assertKey();

  const res = await fetch(ENDPOINTS.job(id), {
    headers: { "Authorization": `Bearer ${process.env.RUNWAY_API_KEY}` }
  });

  if (!res.ok) {
    const text = await res.text();
    const e = new Error(`Runway poll failed: ${res.status} ${text}`);
    (e as any).status = res.status;
    throw e;
  }

  // Adjust mapping to Runway's schema
  const data = await res.json() as any;
  // Example mapping (tweak per real API):
  // data.status in ["queued","running","succeeded","failed"]
  // data.output?.url is the downloadable video
  return {
    status: data.status,
    url: data.output?.url,
    error: data.error,
  };
}