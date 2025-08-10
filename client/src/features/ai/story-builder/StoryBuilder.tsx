import React, { useEffect, useMemo, useRef, useState, lazy } from "react";
import { Stage, Layer, Image as KImage, Text as KText, Rect } from "react-konva";

type BrandKit = {
  primaryColor?: string;
  secondaryColor?: string;
  fontFamily?: string;
  ctaText?: string;
};

type Props = {
  brand?: BrandKit;
  onClose?: () => void;
};

function useHTMLImage(src?: string) {
  const [img, setImg] = useState<HTMLImageElement | null>(null);
  useEffect(() => {
    if (!src) return setImg(null);
    const i = new Image();
    i.crossOrigin = "anonymous";
    i.onload = () => setImg(i);
    i.src = src;
    return () => { setImg(null); };
  }, [src]);
  return img;
}

export default function StoryBuilder({ brand, onClose }: Props) {
  const [upload, setUpload] = useState<string | undefined>();
  const [headline, setHeadline] = useState("Weekend Special");
  const [subtitle, setSubtitle] = useState("Get 20% off until Sunday");
  const [cta, setCta] = useState(brand?.ctaText || "Book Now");
  const [recording, setRecording] = useState(false);
  const [progress, setProgress] = useState<string>("");
  const [duration, setDuration] = useState(6); // seconds
  const [videoUrl, setVideoUrl] = useState<string | null>(null);

  const img = useHTMLImage(upload);

  // Canvas size for 9:16
  const W = 1080, H = 1920;

  // Simple Ken Burns animation state
  const start = useRef<number | null>(null);
  const [t, setT] = useState(0); // 0..1
  useEffect(() => {
    let raf = 0;
    const loop = (ts: number) => {
      if (start.current == null) start.current = ts;
      const elapsed = (ts - start.current) / 1000;
      const p = Math.min(1, (elapsed % duration) / duration);
      setT(p);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); start.current = null; };
  }, [duration]);

  // Upload handler
  const onFile = (f?: File) => {
    if (!f) return;
    const url = URL.createObjectURL(f);
    setUpload(url);
  };

  // Record canvas to WebM
  const stageRef = useRef<any>(null);
  async function recordWebM() {
    if (!stageRef.current) return;
    setVideoUrl(null);
    const canvas: HTMLCanvasElement = stageRef.current.toCanvas();
    const stream = canvas.captureStream(30);
    const chunks: BlobPart[] = [];
    const rec = new MediaRecorder(stream, { mimeType: "video/webm;codecs=vp9" });
    rec.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
    rec.onstop = () => {
      const blob = new Blob(chunks, { type: "video/webm" });
      const url = URL.createObjectURL(blob);
      setVideoUrl(url);
      setRecording(false);
    };
    setRecording(true);
    rec.start();
    setProgress("Recording…");
    await new Promise(r => setTimeout(r, duration * 1000 + 200));
    rec.stop();
    setProgress("Done");
  }

  // Optional MP4 transcode (lazy-load FFmpeg WASM)
  async function transcodeToMp4() {
    if (!videoUrl) return;
    setProgress("Loading encoder… (~6–10MB)");
    const { FFmpeg } = await import("@ffmpeg/ffmpeg");
    const { fetchFile } = await import("@ffmpeg/util");
    const ffmpeg = new FFmpeg();
    await ffmpeg.load();
    setProgress("Transcoding to MP4…");
    const data = await fetchFile(videoUrl);
    await ffmpeg.writeFile("in.webm", data);
    await ffmpeg.exec(["-i", "in.webm", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-movflags", "+faststart", "out.mp4"]);
    const mp4 = await ffmpeg.readFile("out.mp4");
    const blob = new Blob([mp4 as any], { type: "video/mp4" });
    const url = URL.createObjectURL(blob);
    setVideoUrl(url);
    setProgress("MP4 ready");
  }

  // Compute pan/zoom based on t
  const pan = useMemo(() => {
    const zoom = 1.1 + 0.05 * Math.sin(t * Math.PI);   // 1.1 → 1.15
    const x = (Math.sin(t * 2 * Math.PI) * 0.5 + 0.5) * (W * 0.05);
    const y = (Math.cos(t * 2 * Math.PI) * 0.5 + 0.5) * (H * 0.05);
    return { zoom, x, y };
  }, [t]);

  return (
    <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center">
      <div className="bg-white w-[1100px] max-w-[95vw] rounded-2xl shadow-xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-3 border-b">
          <h2 className="font-semibold text-lg">Story / Reel Builder (beta)</h2>
          <button onClick={onClose} className="text-sm px-3 py-1 rounded bg-gray-100 hover:bg-gray-200" data-testid="button-close-story-builder">Close</button>
        </div>

        <div className="grid grid-cols-12 gap-6 p-5">
          {/* Left: Controls */}
          <div className="col-span-4 space-y-4">
            <div>
              <label className="text-sm font-medium">Upload background image</label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => onFile(e.target.files?.[0] ?? undefined)}
                className="block w-full mt-2"
                data-testid="input-upload-image"
              />
            </div>

            <div>
              <label className="text-sm font-medium">Headline</label>
              <input value={headline} onChange={e=>setHeadline(e.target.value)}
                     className="mt-1 w-full rounded border px-3 py-2"
                     data-testid="input-headline"/>
            </div>

            <div>
              <label className="text-sm font-medium">Subtitle</label>
              <input value={subtitle} onChange={e=>setSubtitle(e.target.value)}
                     className="mt-1 w-full rounded border px-3 py-2"
                     data-testid="input-subtitle"/>
            </div>

            <div>
              <label className="text-sm font-medium">CTA</label>
              <input value={cta} onChange={e=>setCta(e.target.value)}
                     className="mt-1 w-full rounded border px-3 py-2"
                     data-testid="input-cta"/>
            </div>

            <div className="flex items-center gap-3">
              <label className="text-sm">Duration</label>
              <select value={duration} onChange={e=>setDuration(parseInt(e.target.value))}
                      className="rounded border px-2 py-1"
                      data-testid="select-duration">
                <option value={6}>6s</option>
                <option value={8}>8s</option>
                <option value={10}>10s</option>
              </select>
            </div>

            <div className="space-y-2">
              <button
                disabled={!img || recording}
                onClick={recordWebM}
                className="w-full rounded-lg bg-yellow-500 text-black font-semibold px-4 py-2 disabled:opacity-50"
                data-testid="button-export-webm">
                {recording ? "Recording…" : "Export Draft (WebM)"}
              </button>

              <button
                disabled={!videoUrl || recording}
                onClick={transcodeToMp4}
                className="w-full rounded-lg bg-black text-white font-semibold px-4 py-2 disabled:opacity-50"
                data-testid="button-convert-mp4">
                Convert to MP4 (beta)
              </button>

              {progress && <p className="text-xs text-gray-600" data-testid="text-progress">{progress}</p>}
              {videoUrl && (
                <a href={videoUrl} download className="inline-block text-sm underline text-blue-600" data-testid="link-download-video">
                  Download video
                </a>
              )}
            </div>
          </div>

          {/* Right: Preview */}
          <div className="col-span-8">
            <div className="mx-auto border rounded-xl shadow-sm bg-black">
              <Stage
                width={W/2}
                height={H/2}
                ref={stageRef as any}
                scaleX={0.5}
                scaleY={0.5}
                style={{ background: "#000" }}
              >
                <Layer>
                  {/* Background image with pan/zoom */}
                  {img && (
                    <KImage
                      image={img}
                      x={-pan.x}
                      y={-pan.y}
                      width={W * pan.zoom}
                      height={H * pan.zoom}
                    />
                  )}

                  {/* Gradient overlay */}
                  <Rect x={0} y={H*0.55} width={W} height={H*0.45} fillLinearGradientStartPoint={{x:0,y:H*0.55}}
                        fillLinearGradientEndPoint={{x:0,y:H}}
                        fillLinearGradientColorStops={[0,"rgba(0,0,0,0)",1,"rgba(0,0,0,0.65)"]} />

                  {/* Text */}
                  <KText
                    text={headline}
                    x={60} y={H*0.62}
                    width={W-120}
                    fontFamily={brand?.fontFamily || "Inter"}
                    fontStyle="700"
                    fontSize={86}
                    fill="#ffffff"
                    align="left"
                  />
                  <KText
                    text={subtitle}
                    x={60} y={H*0.72}
                    width={W-120}
                    fontFamily={brand?.fontFamily || "Inter"}
                    fontSize={48}
                    fill="#e5e7eb"
                    align="left"
                  />

                  {/* CTA pill with gentle bounce */}
                  <Rect
                    x={60}
                    y={H*0.82 + Math.sin(t*2*Math.PI)*6}
                    width={420}
                    height={96}
                    cornerRadius={48}
                    fill={brand?.primaryColor || "#FACC15"}
                  />
                  <KText
                    text={cta}
                    x={60}
                    y={H*0.82 + 24 + Math.sin(t*2*Math.PI)*6}
                    width={420}
                    align="center"
                    fontFamily={brand?.fontFamily || "Inter"}
                    fontStyle="700"
                    fontSize={44}
                    fill={brand?.secondaryColor || "#111827"}
                  />
                </Layer>
              </Stage>
            </div>

            <p className="text-xs text-gray-500 mt-3">
              Tip: Use Export Draft for a quick preview. MP4 transcode loads an encoder only when you click.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}