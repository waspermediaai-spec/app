import React from "react";

type TabDef = {
  id: string;
  label: string;
  badge?: string;
  icon?: React.ReactNode;
  // Render the feature panel; you can wrap lazy components in <Suspense> here.
  render: () => React.ReactNode;
};

type Props = {
  tabs: TabDef[];
  storageKey?: string; // remember last-opened tab per user
  className?: string;
};

export default function AiFeatureTabs({ tabs, storageKey = "ai_active_tab", className }: Props) {
  const [active, setActive] = React.useState<string>(() => {
    const fromUrl = typeof window !== "undefined" ? new URLSearchParams(location.search).get("ai") : null;
    const saved = typeof window !== "undefined" ? localStorage.getItem(storageKey) : null;
    return fromUrl || saved || tabs[0]?.id;
  });

  React.useEffect(() => {
    if (active) localStorage.setItem(storageKey, active);
  }, [active, storageKey]);

  const Current = tabs.find(t => t.id === active);

  return (
    <div className={className}>
      {/* Tab bar */}
      <div className="overflow-x-auto">
        <div className="flex gap-2 md:gap-3">
          {tabs.map(t => {
            const is = t.id === active;
            return (
              <button
                key={t.id}
                onClick={() => setActive(t.id)}
                className={[
                  "whitespace-nowrap rounded-full border px-3 py-1.5 text-sm md:text-base",
                  is ? "text-wasper-dark border-wasper-gold" : "bg-white text-gray-800 hover:bg-gray-50 border-gray-300"
                ].join(" ")}
                style={is ? { backgroundColor: '#F5C72E' } : {}}
                aria-pressed={is}
              >
                <span className="inline-flex items-center gap-2">
                  {t.icon ? <span className="text-base">{t.icon}</span> : null}
                  <span>{t.label}</span>
                  {t.badge ? (
                    <span className={is
                        ? "text-xs px-2 py-0.5 rounded text-wasper-dark"
                        : "text-xs px-2 py-0.5 rounded bg-gray-100 text-gray-700"}
                      style={is ? { backgroundColor: 'rgba(51, 49, 50, 0.2)' } : {}}>
                      {t.badge}
                    </span>
                  ) : null}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Panel */}
      <div className="mt-4 md:mt-6 rounded-2xl border bg-white shadow-sm">
        <div className="p-4 md:p-6">
          {Current ? Current.render() : <div className="text-gray-500">Nothing selected.</div>}
        </div>
      </div>
    </div>
  );
}