import React, { Suspense, lazy, useState } from "react";

const StoryBuilder = lazy(() => import("./StoryBuilder"));

export default function StoryBuilderEntryCard() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <div className="rounded-2xl border p-4 bg-white shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-semibold text-lg">Story / Reel Builder</h3>
            <p className="text-sm text-gray-600">Create on-brand 9:16 videos from images with animated text & CTA.</p>
          </div>
          <button
            onClick={() => setOpen(true)}
            className="rounded-lg bg-black text-white px-4 py-2 text-sm font-medium"
            data-testid="button-open-story-builder">
            Open Builder
          </button>
        </div>
      </div>

      {open && (
        <Suspense fallback={
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center">
            <div className="bg-white px-6 py-4 rounded-xl shadow">Loading builder…</div>
          </div>
        }>
          <StoryBuilder onClose={() => setOpen(false)} />
        </Suspense>
      )}
    </>
  );
}