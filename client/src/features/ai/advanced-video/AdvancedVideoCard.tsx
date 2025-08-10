import React, { useEffect, useState, Suspense, lazy } from "react";

function Euro({ cents }: { cents: number }) {
  return <>{(cents/100).toFixed(2)}</>;
}

export default function AdvancedVideoCard() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <div className="rounded-2xl border p-4 bg-white shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-semibold text-lg">Advanced Video (Runway) — beta</h3>
            <p className="text-sm text-gray-600">Generate short, cinematic clips from text. 6–8 seconds.</p>
          </div>
          <button onClick={()=>setOpen(true)} className="rounded-lg bg-black text-white px-4 py-2 text-sm font-medium">
            Open
          </button>
        </div>
      </div>

      {open && (
        <Suspense fallback={
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center">
            <div className="bg-white px-6 py-4 rounded-xl shadow">Loading…</div>
          </div>
        }>
          <RunwayModal onClose={()=>setOpen(false)} />
        </Suspense>
      )}
    </>
  );
}

// Lazy inline (keeps bundle small)
function RunwayModal({ onClose }: { onClose: ()=>void }) {
  const [balance, setBalance] = useState<{ eurocents_remaining:number; eurocents_rate_per_sec:number }|null>(null);
  const [prompt, setPrompt] = useState("Cinematic slow-motion coffee pour on a wooden table, natural light, product-focused");
  const [seconds, setSeconds] = useState<6|8>(6);
  const [jobId, setJobId] = useState<string| null>(null);
  const [status, setStatus] = useState<"idle"|"queued"|"running"|"succeeded"|"failed">("idle");
  const [url, setUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function loadBalance() {
    const res = await fetch("/api/video/runway/balance");
    if (res.ok) setBalance(await res.json());
  }

  useEffect(()=>{ loadBalance(); },[]);

  const estimate = balance ? balance.eurocents_rate_per_sec * seconds : 0;
  const canAfford = balance ? estimate <= balance.eurocents_remaining : true;

  async function submit() {
    setError(null); setUrl(null); setStatus("queued");
    const res = await fetch("/api/video/runway/jobs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt, seconds })
    });
    if (!res.ok) {
      const j = await res.json().catch(()=>({}));
      setError(j.error || "Submit failed");
      setStatus("failed");
      return;
    }
    const j = await res.json();
    setJobId(j.id);
    poll(j.id);
    loadBalance(); // refresh credits
  }

  async function poll(id: string) {
    setStatus("running");
    const tick = async () => {
      const r = await fetch(`/api/video/runway/jobs/${id}`);
      if (!r.ok) {
        const j = await r.json().catch(()=>({}));
        setError(j.error || "Poll failed");
        setStatus("failed");
        return;
      }
      const j = await r.json() as { status: string; url?: string; error?: string };
      if (j.status === "succeeded" && j.url) {
        setStatus("succeeded");
        setUrl(j.url);
      } else if (j.status === "failed") {
        setStatus("failed");
        setError(j.error || "Generation failed");
      } else {
        setTimeout(tick, 3500);
      }
    };
    tick();
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center">
      <div className="bg-white w-[960px] max-w-[95vw] rounded-2xl shadow-xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-3 border-b">
          <h2 className="font-semibold text-lg">Advanced Video (Runway) — beta</h2>
          <button onClick={onClose} className="text-sm px-3 py-1 rounded bg-gray-100 hover:bg-gray-200">Close</button>
        </div>

        <div className="grid grid-cols-12 gap-6 p-5">
          {/* Left: form */}
          <div className="col-span-5 space-y-4">
            <div>
              <label className="text-sm font-medium">Prompt</label>
              <textarea value={prompt} onChange={e=>setPrompt(e.target.value)} rows={5}
                        className="mt-1 w-full rounded border px-3 py-2" />
              <p className="text-xs text-gray-500 mt-1">
                Keep it product-safe and specific. We'll enforce content policy on the server.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <label className="text-sm font-medium">Duration</label>
              <select value={seconds} onChange={e=>setSeconds(parseInt(e.target.value) as 6|8)}
                      className="rounded border px-2 py-1">
                <option value={6}>6 seconds</option>
                <option value={8}>8 seconds</option>
              </select>
            </div>

            <div className="rounded-lg bg-gray-50 p-3 text-sm">
              {balance ? (
                <>
                  <div>Included credit: <b>€<Euro cents={balance.eurocents_remaining} /></b> remaining</div>
                  <div>Estimated cost: <b>€<Euro cents={estimate} /></b> ({seconds}s @ €<Euro cents={balance.eurocents_rate_per_sec} />/s)</div>
                </>
              ) : <div>Checking credits…</div>}
            </div>

            <button
              disabled={!canAfford || status==="running"}
              onClick={submit}
              className="w-full rounded-lg bg-yellow-500 text-black font-semibold px-4 py-2 disabled:opacity-50">
              {canAfford ? "Generate Video" : "Not enough included credit"}
            </button>

            {error && <p className="text-sm text-red-600">{error}</p>}
          </div>

          {/* Right: status / result */}
          <div className="col-span-7">
            <div className="rounded-xl border bg-white p-4 h-[420px] flex items-center justify-center">
              {status === "idle" && <p className="text-gray-500">Ready when you are.</p>}
              {status === "queued" && <p>Queued…</p>}
              {status === "running" && <p>Generating… this usually takes ~30–90 seconds.</p>}
              {status === "failed" && <p className="text-red-600">Generation failed. {error}</p>}
              {status === "succeeded" && url && (
                <video src={url} controls playsInline className="max-h-[360px] rounded-lg shadow" />
              )}
            </div>
          </div>
        </div>

        <div className="px-5 py-3 border-t bg-gray-50 text-xs text-gray-600">
          <b>Note:</b> Generated videos are subject to Runway's terms. Impact plan includes €3 credit (~25 seconds).
          Professional video creation requires separate agreement.
        </div>
      </div>
    </div>
  );
}