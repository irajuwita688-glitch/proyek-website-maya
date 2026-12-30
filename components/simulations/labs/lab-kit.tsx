import { CheckCircle2, Lightbulb, MousePointer2, Sparkles, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { Tex } from "@/components/math/tex";
import { cn } from "@/lib/utils";

export type LabStep = {
  icon: LucideIcon;
  title: string;
  text: string;
};

export function LabInstructions({
  steps,
  title = "Petunjuk Penggunaan",
}: {
  steps: LabStep[];
  title?: string;
}) {
  return (
    <section className="lab-panel mb-5 p-4 sm:p-5" aria-label={title}>
      <div className="flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-[0.16em] text-cyan-300">
        <MousePointer2 size={13} />
        {title}
      </div>
      <ol className="mt-3 grid gap-2.5 sm:grid-cols-3">
        {steps.map((step, index) => (
          <li
            key={step.title}
            className="lab-panel-soft flex items-start gap-3 p-3"
          >
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-gradient-to-br from-cyan-400/20 to-violet-500/20 font-mono text-[11px] font-bold text-cyan-200 ring-1 ring-inset ring-cyan-300/25">
              0{index + 1}
            </span>
            <div className="min-w-0">
              <p className="flex items-center gap-1.5 text-[12.5px] font-extrabold text-white">
                <step.icon size={13} className="shrink-0 text-cyan-300" />
                {step.title}
              </p>
              <p className="mt-1 text-[11.5px] leading-relaxed text-slate-400">
                {step.text}
              </p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

export type ScienceFormula = { label: string; tex: string };

export function ScienceSection({
  paragraphs,
  points,
  formulas,
  observation,
  observationTitle = "Catatan pengamatanmu",
  className,
}: {
  paragraphs: ReactNode[];
  points: { title: string; text: string }[];
  formulas?: ScienceFormula[];
  observation?: ReactNode;
  observationTitle?: string;
  className?: string;
}) {
  return (
    <section
      className={cn("lab-panel mt-6 p-5 sm:p-6", className)}
      aria-label="Penjelasan ilmiah"
    >
      <div className="flex items-center gap-2.5">
        <span className="grid h-9 w-9 place-items-center rounded-xl bg-amber-400/15 text-amber-300 ring-1 ring-inset ring-amber-300/25">
          <Lightbulb size={17} />
        </span>
        <div>
          <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-amber-300/80">
            Sains di balik eksperimen
          </p>
          <h2 className="text-base font-extrabold tracking-tight text-white sm:text-lg">
            Penjelasan Ilmiah
          </h2>
        </div>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-[1.08fr_0.92fr]">
        <div className="min-w-0">
          <div className="space-y-3 text-[13px] leading-relaxed text-slate-300/90">
            {paragraphs.map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
          </div>

          <ul className="mt-4 grid gap-2">
            {points.map((point) => (
              <li
                key={point.title}
                className="lab-panel-soft flex items-start gap-2.5 p-3"
              >
                <CheckCircle2
                  size={15}
                  className="mt-0.5 shrink-0 text-cyan-300"
                />
                <p className="text-[12px] leading-relaxed text-slate-300/85">
                  <span className="font-extrabold text-white">
                    {point.title}.
                  </span>{" "}
                  {point.text}
                </p>
              </li>
            ))}
          </ul>
        </div>

        <div className="min-w-0 space-y-3">
          {formulas && formulas.length > 0 ? (
            <div className="lab-panel-soft p-4">
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
                {formulas.map((formula) => (
                  <div key={formula.label}>
                    <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-slate-400">
                      {formula.label}
                    </p>
                    <div className="mt-1.5 overflow-x-auto py-0.5 text-[13px] text-cyan-50 lab-scroll">
                      <Tex block>{formula.tex}</Tex>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : null}

          {observation ? (
            <div className="rounded-2xl border border-amber-300/20 bg-gradient-to-br from-amber-400/[0.12] to-amber-300/[0.03] p-4">
              <p className="flex items-center gap-2 text-[10px] font-extrabold uppercase tracking-[0.16em] text-amber-200">
                <Sparkles size={13} />
                {observationTitle}
              </p>
              <div className="mt-2 text-[12.5px] leading-relaxed text-amber-50/85">
                {observation}
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
