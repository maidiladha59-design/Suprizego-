"use client";

import { useRef, useState } from "react";
import { ArrowDownIcon } from "@/components/ui/icons";
import { SurpriseReader } from "@/components/surprise/surprise-reader";
import type { DemoActivity, DemoActivityKind, DemoTheme } from "@/lib/demo-flow";
import { getExample } from "@/lib/examples";
import { DemoFloatingContact } from "./demo/demo-floating-contact";
import { DemoSenderPanel } from "./demo/demo-sender-panel";
import { DemoThemeControls } from "./demo/demo-controls";

const EXAMPLE = getExample("pengakuan")!;

export function HeroDemo({ contactEmail }: { contactEmail: string }) {
  const [theme, setTheme] = useState<DemoTheme>("pink");
  const [runId, setRunId] = useState(0);
  const [activities, setActivities] = useState<DemoActivity[]>([]);
  const activityId = useRef(0);

  function addActivity(kind: DemoActivityKind, text: string) {
    activityId.current += 1;
    const activity = { id: activityId.current, kind, text };
    setActivities((current) => [...current, activity]);
  }

  function resetDemo() {
    setRunId((current) => current + 1);
    setActivities([]);
  }

  return (
    <>
      <div className="animate-rise-late relative mx-auto w-full max-w-[340px] justify-self-center md:col-start-2 md:row-span-2 md:row-start-1 md:self-center">
        <div className="mb-3 text-center">
          <span
            className="sticker rotate-2 bg-white px-[11.2px] py-[3.2px] text-xs"
            style={{ display: "inline-block", fontWeight: 400, letterSpacing: "normal", lineHeight: "16px" }}
          >
            Ini beneran bisa dimainin <ArrowDownIcon className="inline size-4 align-[-2px]" />
          </span>
        </div>

        <SurpriseReader
          key={runId}
          page={{ ...EXAMPLE, musicUrl: "/audio/demo-senja.wav" }}
          embedded
          mode={theme === "night" ? "night" : "day"}
          onModeChange={(mode) => setTheme(mode === "night" ? "night" : "pink")}
          onOpen={() => addActivity("open", "Sekar membuka halamanmu")}
          onAnswer={(attempts) =>
            addActivity(
              "yes",
              `Sekar jawab MAU${attempts > 0 ? ` (setelah ${attempts}x menekan tombol Nggak)` : ""}`,
            )
          }
          onRestart={() => setActivities([])}
        />

        <DemoThemeControls theme={theme} onThemeChange={setTheme} onReset={resetDemo} />
      </div>

      <DemoSenderPanel activities={activities} />
      <DemoFloatingContact contactEmail={contactEmail} />
    </>
  );
}
