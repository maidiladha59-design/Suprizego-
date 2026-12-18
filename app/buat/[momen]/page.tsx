import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EditorWorkspace } from "@/components/editor/editor-workspace";
import { SiteHeader } from "@/components/site/site-header";
import { normalizeOpener } from "@/lib/openers";
import { MOMENT_IDS, getMoment, isMomentId } from "@/lib/moments";
import { isPlanId, type PlanId } from "@/lib/plans";
import { getSpecialDayOccurrences } from "@/lib/special-days";

type PageProps = {
  params: Promise<{ momen: string }>;
  searchParams: Promise<{ paket?: string | string[]; desain?: string | string[]; hari?: string | string[] }>;
};

export function generateStaticParams() {
  return MOMENT_IDS.map((momen) => ({ momen }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { momen } = await params;

  if (!isMomentId(momen)) {
    return { title: "Momen tidak dikenal", robots: { index: false, follow: false } };
  }

  const moment = getMoment(momen);

  return {
    title: `Bikin halaman ${moment.label}`,
    description: `Susun halaman kejutan ${moment.label.toLowerCase()}: desain, nama, cerita, dan pratinjau langsung sebelum dibagikan.`,
  };
}

export default async function EditorPage({ params, searchParams }: PageProps) {
  const { momen } = await params;

  if (!isMomentId(momen)) {
    notFound();
  }

  const planParam = (await searchParams).paket;
  const requestedPlan = Array.isArray(planParam) ? planParam[0] : planParam;
  const initialPlanId: PlanId | null = isPlanId(requestedPlan) ? requestedPlan : null;
  const first = (value?: string | string[]) => (Array.isArray(value) ? value[0] : value);
  const query = await searchParams;
  const designParam = first(query.desain);
  const initialOpener = designParam ? normalizeOpener(designParam) : null;
  const dayParam = first(query.hari) ?? null;
  const specialDays = getSpecialDayOccurrences();

  return (
    <div className="min-h-screen bg-paper bg-dots-soft">
      <SiteHeader />

      <main>
        <EditorWorkspace
          moment={getMoment(momen)}
          initialPlanId={initialPlanId}
          specialDays={specialDays}
          initialOpener={initialOpener}
          initialSpecialDay={dayParam}
        />
      </main>
    </div>
  );
}
