import { useState } from "react";

/**
 * The example alert that slides in over the hero figure. The cross closes it,
 * so a visitor can see the whole twin; it is back the next time the page loads.
 */
export default function HeroAlertCard({ className = "" }: { className?: string }) {
  const [state, setState] = useState<"open" | "closing" | "closed">("open");
  if (state === "closed") return null;

  const close = () => {
    setState("closing");
    // as long as the fade in .drift-card.is-closing
    window.setTimeout(() => setState("closed"), 200);
  };

  return (
    <div className={`drift-card rounded-[24px] p-6 text-cream ${state === "closing" ? "is-closing" : ""} ${className}`}>
      <button
        type="button"
        onClick={close}
        aria-label="Close this example alert"
        className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-cream transition-[background-color,transform] duration-150 hover:bg-white/20 active:scale-[0.94]"
      >
        <svg aria-hidden="true" width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
          <path d="M2 2 12 12M12 2 2 12" />
        </svg>
      </button>
      <p className="flex flex-col pr-10 text-[13px] leading-[1.45]">
        <span className="font-semibold text-[#ffb866]">Twin noticed a drift</span>
        <span className="text-navy-100">Illustrative</span>
      </p>
      <p className="mt-3 font-display text-[22px] font-medium leading-[1.15] tracking-[-0.02em]">
        Your stress and sleep have shifted over 14 days.
      </p>
      <p className="mt-2.5 text-[15px] leading-[1.5] text-navy-100">
        Resting heart rate up 5 bpm. Deep sleep down. Worth a check-in with your doctor.
      </p>
      <p className="mt-4 border-t border-white/10 pt-3.5 text-[13px] font-semibold text-accent-300">
        Report ready for your cardiologist
      </p>
    </div>
  );
}
