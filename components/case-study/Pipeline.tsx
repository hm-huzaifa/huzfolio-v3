import type { PipelineStep } from "@/content/types";

/** The steps of a system, in order. A real sequence, so the numbers carry meaning. */
export function Pipeline({ steps }: { steps: PipelineStep[] }) {
  return (
    <ol className="grid gap-3 sm:grid-cols-2 lg:grid-flow-col lg:grid-cols-none lg:auto-cols-fr">
      {steps.map((step, index) => (
        <li
          key={step.name}
          className="card relative flex gap-4 p-4 sm:block sm:p-5"
          data-reveal=""
          style={{ "--i": index } as React.CSSProperties}
        >
          <span className="grid size-8 shrink-0 place-items-center rounded-full bg-accent font-label text-xs font-bold text-white">
            {index + 1}
          </span>
          <div>
            <p className="font-bold text-text sm:mt-4">{step.name}</p>
            <p className="mt-1 text-sm leading-relaxed text-muted sm:mt-1.5">
              {step.detail}
            </p>
          </div>
        </li>
      ))}
    </ol>
  );
}
