import { STAGES } from "@/lib/orders";
import type { OrderStatus } from "@/lib/orders";

export default function OrderTimeline({ status }: { status: OrderStatus }) {
  return (
    <div>
      <div className="grid grid-cols-5 gap-1 sm:gap-2 mb-4">
        {STAGES.map((stage, i) => {
          const done = i < status.stageIndex;
          const current = i === status.stageIndex;
          return (
            <div key={stage} className="flex flex-col items-center text-center gap-2">
              <div
                className={`w-7 h-7 sm:w-9 sm:h-9 shrink-0 rounded-full flex items-center justify-center font-jakarta font-bold text-[10px] sm:text-xs font-bold border transition-colors duration-500 ${
                  done
                    ? "bg-[#0F172A] border-[#0F172A] text-[#F8F7F2]"
                    : current
                      ? "bg-[#1B66D1] border-[#1B66D1] text-white timeline-pulse"
                      : "bg-transparent border-[#0F172A]/15 text-[#0F172A]/30"
                }`}
              >
                {done ? "✓" : i + 1}
              </div>
              <span
                className={`font-jakarta text-[8px] sm:text-[10px] tracking-wide uppercase leading-tight ${
                  done || current ? "text-[#0F172A] font-semibold" : "text-[#0F172A]/35"
                }`}
              >
                {stage}
              </span>
            </div>
          );
        })}
      </div>

      <div className="h-1.5 rounded-full bg-[#0F172A]/08 overflow-hidden mb-4">
        <div
          className="h-full rounded-full bg-[#1B66D1] transition-[width] duration-700 ease-out"
          style={{ width: `${status.progressPercent}%` }}
        />
      </div>

      <p className="font-jakarta text-[0.85rem] text-[#0F172A]/60 text-center">{status.etaLabel}</p>
    </div>
  );
}
