import { STAGES } from "@/lib/orders";
import type { OrderStatus } from "@/lib/orders";

export default function OrderTimeline({ status }: { status: OrderStatus }) {
  const subLabels = [
    "Collected from door",
    "Wash, clean & press",
    status.stageIndex === STAGES.length - 1 ? "Ready & delivered" : status.etaLabel,
  ];

  return (
    <div className="py-2">
      <ol className="flex items-start justify-between">
        {STAGES.map((stage, i) => {
          const isCompleted = i < status.stageIndex;
          const isCurrent = i === status.stageIndex;
          const isReached = i <= status.stageIndex;
          const connectorActive = i < status.stageIndex;

          return (
            <li key={stage} className="relative flex-1 flex flex-col items-center text-center px-1">
              {/* Dotted connector line to next circle */}
              {i < STAGES.length - 1 && (
                <div
                  aria-hidden="true"
                  className={`absolute top-[17px] sm:top-[19px] left-[calc(50%+22px)] right-[calc(-50%+22px)] border-t-2 border-dotted transition-colors duration-300 ${
                    connectorActive ? "border-[#1B66D1]" : "border-[#0F172A]/20"
                  }`}
                />
              )}

              {/* Numbered circle */}
              <div
                className={`relative z-10 w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center font-jakarta font-bold text-[13px] sm:text-sm tabular-nums transition-all duration-300 ${
                  isReached
                    ? "bg-[#1B66D1] text-white shadow-sm shadow-[#1B66D1]/30"
                    : "bg-white border border-[#0F172A]/20 text-[#0F172A]/45"
                } ${isCurrent ? "ring-4 ring-[#1B66D1]/18" : ""}`}
              >
                {i + 1}
              </div>

              {/* Stage title */}
              <span
                className={`mt-3 font-jakarta text-[12px] sm:text-[13px] leading-tight transition-colors ${
                  isCompleted
                    ? "font-bold text-[#1B66D1]"
                    : isCurrent
                      ? "font-bold text-[#0F172A]"
                      : "font-semibold text-[#0F172A]/45"
                }`}
              >
                {stage}
              </span>

              {/* Sub-label */}
              <span
                className={`mt-1 font-jakarta text-[11px] leading-tight ${
                  isCompleted
                    ? "text-[#1B66D1]/80"
                    : isCurrent
                      ? "text-[#0F172A]/65"
                      : "text-[#0F172A]/40"
                }`}
              >
                {subLabels[i]}
              </span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
