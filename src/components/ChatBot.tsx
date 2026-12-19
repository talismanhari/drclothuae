import { useEffect, useRef, useState } from "react";
import { ADDRESS_LINE, HOURS_LABEL, MAPS_URL, WA } from "@/lib/contact";

type Message = {
  id: number;
  from: "bot" | "user";
  text: string;
  link?: { href: string; label: string };
};

const HINT_DISMISSED_KEY = "doctorcloth_chat_hint_dismissed";
const GREETING = "Hello! DoctorCloth Care here 👋 How can I help today?";

export default function ChatBot() {
  const [open, setOpen] = useState(false);
  const [rendered, setRendered] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [showHint, setShowHint] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const threadEndRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const openRef = useRef(open);
  openRef.current = open;

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.muted = true;
    }
  }, []);

  useEffect(() => {
    if (open) {
      setRendered(true);
    } else if (rendered) {
      const t = setTimeout(() => setRendered(false), 200);
      return () => clearTimeout(t);
    }
  }, [open, rendered]);

  function dismissHint(persist: boolean) {
    setShowHint(false);
    if (persist) {
      try {
        localStorage.setItem(HINT_DISMISSED_KEY, "1");
      } catch {
        // ignore
      }
    }
  }

  useEffect(() => {
    let alreadyDismissed = false;
    try {
      alreadyDismissed = localStorage.getItem(HINT_DISMISSED_KEY) === "1";
    } catch {
      // ignore
    }
    if (alreadyDismissed) return;

    let idleTimer: ReturnType<typeof setTimeout>;
    let hideTimer: ReturnType<typeof setTimeout>;

    function scheduleIdle() {
      clearTimeout(idleTimer);
      clearTimeout(hideTimer);
      setShowHint(false);
      idleTimer = setTimeout(() => {
        if (openRef.current) return;
        setShowHint(true);
        hideTimer = setTimeout(() => setShowHint(false), 8000);
      }, 45000);
    }

    const events: (keyof WindowEventMap)[] = ["mousemove", "scroll", "keydown", "touchstart", "click"];
    events.forEach((ev) => window.addEventListener(ev, scheduleIdle, { passive: true }));
    scheduleIdle();

    return () => {
      clearTimeout(idleTimer);
      clearTimeout(hideTimer);
      events.forEach((ev) => window.removeEventListener(ev, scheduleIdle));
    };
  }, []);

  useEffect(() => {
    function onOutside(e: MouseEvent) {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    function onEscape(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", onOutside);
    document.addEventListener("keydown", onEscape);
    return () => {
      document.removeEventListener("mousedown", onOutside);
      document.removeEventListener("keydown", onEscape);
    };
  }, []);

  useEffect(() => {
    if (open && messages.length === 0) {
      setMessages([{ id: Date.now(), from: "bot", text: GREETING }]);
    }
  }, [open, messages.length]);

  useEffect(() => {
    threadEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages]);

  function respond(question: string, answer: string, link?: Message["link"]) {
    setMessages((m) => [
      ...m,
      { id: Date.now(), from: "user", text: question },
      { id: Date.now() + 1, from: "bot", text: answer, link },
    ]);
  }

  function handleLocation() {
    respond("Where we are located", ADDRESS_LINE, { href: MAPS_URL, label: "Get Directions →" });
  }

  function handleHours() {
    respond("Store timings", HOURS_LABEL);
  }

  function handleOrderUpdates() {
    respond("Order updates", "Here you go — taking you to your order tracking.");
    document.getElementById("track")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function handleCustomerService() {
    respond("Customer service", "Opening WhatsApp so our team can help.");
    window.open(WA, "_blank", "noopener,noreferrer");
  }

  return (
    <div ref={rootRef} className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-4 md:bottom-auto md:top-1/2 md:-translate-y-1/2 md:right-6 z-40">
      {rendered && (
        <div
          className={`chatbot-panel absolute bottom-[68px] right-0 w-72 max-w-[calc(100vw-2rem)] rounded-3xl border border-white/40 shadow-2xl shadow-[#0F172A]/25 overflow-hidden backdrop-blur-xl bg-white transition-all duration-200 ease-out ${
            open ? "opacity-100 scale-100 translate-y-0" : "opacity-0 scale-95 translate-y-2 pointer-events-none"
          }`}
        >
          <div className="flex items-center gap-2.5 px-5 pt-5 pb-3">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#0F172A] to-[#1B66D1] flex items-center justify-center shrink-0 shadow-md shadow-[#0F172A]/30">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <rect x="4" y="2" width="16" height="20" rx="3" />
                <line x1="4" y1="7" x2="20" y2="7" />
                <circle cx="8" cy="4.5" r="0.8" fill="#5CC2F2" stroke="none" />
                <circle cx="11" cy="4.5" r="0.8" fill="#FFFFFF" stroke="none" />
                <circle cx="12" cy="14" r="4.5" />
                <path d="M8.5 14.5c1.5 1 2.5-1 4 0s2-0.5 3-0.5" stroke="#5CC2F2" strokeWidth="1.4" />
              </svg>
            </div>
            <div className="font-jakarta font-bold text-[#0F172A] font-bold text-sm tracking-wide">DoctorCloth Care</div>
          </div>

          <div className="px-4 max-h-56 overflow-y-auto flex flex-col gap-2">
            {messages.map((m) => (
              <div key={m.id} className={`chatbot-msg flex ${m.from === "user" ? "justify-end" : "justify-start"}`}>
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2 font-jakarta text-[12.5px] leading-relaxed ${
                    m.from === "user"
                      ? "bg-gradient-to-br from-[#0F172A] to-[#1B66D1] text-white"
                      : "bg-white/70 backdrop-blur-sm border border-[#0F172A]/08 text-[#0F172A]"
                  }`}
                >
                  {m.text}
                  {m.link && (
                    <a
                      href={m.link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block mt-1.5 font-semibold text-[#1B66D1] hover:underline"
                    >
                      {m.link.label}
                    </a>
                  )}
                </div>
              </div>
            ))}
            <div ref={threadEndRef} />
          </div>

          <div className="px-5 pt-3 pb-2">
            <span className="font-jakarta text-[10px] font-semibold uppercase tracking-wider text-[#0F172A]/40">Quick actions</span>
          </div>

          <div className="px-3 pb-4 flex flex-wrap gap-2">
            <button
              onClick={handleLocation}
              className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/60 backdrop-blur-sm border border-[#0F172A]/08 hover:bg-white/90 transition-all hover:-translate-y-0.5"
            >
              <span className="font-jakarta text-[12.5px] font-medium text-[#0F172A]">Where we are located</span>
            </button>

            <button
              onClick={handleHours}
              className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/60 backdrop-blur-sm border border-[#0F172A]/08 hover:bg-white/90 transition-all hover:-translate-y-0.5"
            >
              <span className="font-jakarta text-[12.5px] font-medium text-[#0F172A]">Store timings</span>
            </button>

            <button
              onClick={handleOrderUpdates}
              className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/60 backdrop-blur-sm border border-[#0F172A]/08 hover:bg-white/90 transition-all hover:-translate-y-0.5"
            >
              <span className="font-jakarta text-[12.5px] font-medium text-[#0F172A]">Order updates</span>
            </button>

            <button
              onClick={handleCustomerService}
              className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/60 backdrop-blur-sm border border-[#0F172A]/08 hover:bg-white/90 transition-all hover:-translate-y-0.5"
            >
              <span className="font-jakarta text-[12.5px] font-medium text-[#0F172A]">Customer service</span>
              <span className="text-[#25D366] text-xs">●</span>
            </button>
          </div>
        </div>
      )}

      {showHint && !open && (
        <div className="chatbot-hint absolute bottom-[68px] right-0 w-60 max-w-[calc(100vw-2rem)] backdrop-blur-xl bg-white rounded-2xl border border-white/50 shadow-xl shadow-[#0F172A]/20 px-4 py-3.5">
          <button
            type="button"
            onClick={() => dismissHint(true)}
            aria-label="Dismiss"
            className="absolute top-2 right-2 w-6 h-6 flex items-center justify-center rounded-full text-[#0F172A]/35 hover:text-[#0F172A] hover:bg-[#0F172A]/06 transition-colors"
          >
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
          <p className="font-jakarta text-[13px] font-semibold text-[#0F172A] pr-4 mb-0.5">Any doubts? 👋</p>
          <p className="font-jakarta text-[12px] text-[#0F172A]/60 leading-snug">We're here — happy to help you out.</p>
          <div className="absolute -bottom-1.5 right-6 w-3 h-3 bg-[#F8F7F2]/85 border-b border-r border-white/50 rotate-45" />
        </div>
      )}

      <button
        type="button"
        onClick={() => {
          setOpen((v) => !v);
          dismissHint(false);
        }}
        aria-label={open ? "Close chat assistant" : "Open chat assistant"}
        aria-expanded={open}
        className={`relative w-[52px] h-[52px] sm:w-[60px] sm:h-[60px] rounded-full border-2 border-white overflow-hidden bg-[#0B2252] transition-transform duration-200 hover:scale-105 active:scale-95 ${
          open ? "ring-2 ring-[#1B66D1] shadow-xl" : "chatbot-video-pulse"
        }`}
      >
        {/* Instant static fallback underneath until v.mp4 is actively playing */}
        <span
          aria-hidden="true"
          className={`absolute inset-0 flex items-center justify-center bg-gradient-to-br from-[#0B2252] to-[#1B66D1] pointer-events-none transition-opacity duration-200 ${
            open ? "opacity-25" : "opacity-100"
          }`}
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <rect x="4" y="2" width="16" height="20" rx="3" />
            <line x1="4" y1="7" x2="20" y2="7" />
            <circle cx="8" cy="4.5" r="0.8" fill="#5CC2F2" stroke="none" />
            <circle cx="11" cy="4.5" r="0.8" fill="#FFFFFF" stroke="none" />
            <circle cx="12" cy="14" r="4.5" />
            <path d="M8.5 14.5c1.5 1 2.5-1 4 0s2-0.5 3-0.5" stroke="#5CC2F2" strokeWidth="1.4" />
          </svg>
        </span>

        <video
          ref={videoRef}
          src="/v.mp4"
          poster="/logo.png"
          autoPlay
          loop
          muted
          playsInline
          disablePictureInPicture
          disableRemotePlayback
          controls={false}
          preload="auto"
          onPlaying={() => setIsPlaying(true)}
          onWaiting={() => setIsPlaying(false)}
          onStalled={() => setIsPlaying(false)}
          onError={() => setIsPlaying(false)}
          className={`relative w-full h-full object-cover rounded-full pointer-events-none transition-opacity duration-200 ${
            !isPlaying ? "opacity-0" : open ? "opacity-25" : "opacity-100"
          }`}
        />
        <span className={`chatbot-fab-icon bg-[#0B2252]/75 ${!open ? "chatbot-fab-icon-hidden" : ""}`}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round">
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </span>
      </button>
    </div>
  );
}
