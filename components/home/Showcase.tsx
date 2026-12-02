"use client";

import { AnimatePresence, motion, useMotionValue, useReducedMotion, useTransform, type PanInfo } from "motion/react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import type { VariantSummary } from "@/lib/catalogue/types";
import { formatCents, packLabel, unitPriceLabel } from "@/lib/catalogue/format";
import { cn } from "@/lib/format";

export interface ShowcaseSlide {
  product: VariantSummary;
  /** Großes Hintergrundwort */
  word: string;
  /** Sachliche Einordnung (Kategorie/Herkunft) – keine Geschmacksversprechen */
  line: string;
  bg: string;
  fg: string;
  accent: string;
  glow: string;
  dark: boolean;
}

const SWIPE_DISTANCE = 56;
const SWIPE_VELOCITY = 420;

/**
 * Signatur-Element: Getränke-Karussell mit 2,5D-Flip.
 * Ein Zustand (index, Richtung) steuert Flasche, Farbwelt, Hintergrundwort, Text und Fortschritt.
 * Bedienung: Wischen, Ziehen mit der Maus, Pfeil-Buttons, Pfeiltasten, direkte Auswahl (Tabs).
 * Kein Autoplay, kein Scroll-Hijacking (touch-action: pan-y), bei reduzierter Bewegung nur Überblendung.
 */
export function Showcase({ slides }: { slides: ShowcaseSlide[] }) {
  const n = slides.length;
  const [[index, dir], setState] = useState<[number, number]>([0, 1]);
  // Schwung der letzten Geste (1 = normal, bis 1.8 = schneller Wisch): verkürzt Aus- und Einflug, damit die Bewegung zur Hand passt
  const [energy, setEnergy] = useState(1);
  const reduce = useReducedMotion();
  const id = useId();
  const tabs = useRef<Array<HTMLButtonElement | null>>([]);
  const slide = slides[index];
  const p = slide.product;

  const paginate = useCallback((d: number, e = 1) => { setEnergy(e); setState(([i]) => [(i + d + n) % n, d]); }, [n]);
  const select = useCallback((to: number) => setState(([i, d]) => (to === i ? [i, d] : [to, to > i ? 1 : -1])), []);

  // Nachbarbilder vorladen, damit der Wechsel nie auf das Netzwerk wartet
  useEffect(() => {
    for (const d of [-1, 1]) {
      const image = slides[(index + d + n) % n].product.image;
      if (!image) continue;
      const img = new Image();
      img.sizes = "(max-width: 640px) 30vw, 190px";
      img.srcset = `${image.sm} ${image.smW}w, ${image.md} ${image.mdW}w, ${image.src} ${image.w}w`;
    }
  }, [index, n, slides]);

  // Ziehen: Flasche neigt sich mit der Bewegung
  const dragX = useMotionValue(0);
  const tilt = useTransform(dragX, [-220, 0, 220], [-9, 0, 9]);
  const onDragEnd = (_: unknown, info: PanInfo) => {
    // Überwiegend vertikale Gesten gehören dem Seiten-Scroll und wechseln nie das Getränk
    if (Math.abs(info.offset.y) > Math.abs(info.offset.x) * 1.2) return;
    const e = Math.min(1.8, Math.max(1, Math.abs(info.velocity.x) / 700));
    if (info.offset.x < -SWIPE_DISTANCE || info.velocity.x < -SWIPE_VELOCITY) paginate(1, e);
    else if (info.offset.x > SWIPE_DISTANCE || info.velocity.x > SWIPE_VELOCITY) paginate(-1, e);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight" && e.key !== "Home" && e.key !== "End") return;
    e.preventDefault();
    const next = e.key === "Home" ? 0 : e.key === "End" ? n - 1 : (index + (e.key === "ArrowRight" ? 1 : -1) + n) % n;
    if (e.key === "Home" || e.key === "End") select(next);
    else paginate(e.key === "ArrowRight" ? 1 : -1);
    if ((e.target as HTMLElement).getAttribute("role") === "tab") tabs.current[next]?.focus();
  };

  const bottle = {
    enter: (d: number) => (reduce ? { opacity: 0 } : { opacity: 0, x: `${d * 58}%`, rotateY: d * 78, rotateZ: d * 9, scale: 0.86 }),
    center: reduce
      ? { opacity: 1, transition: { duration: 0.3 } }
      : { opacity: 1, x: "0%", rotateY: 0, rotateZ: 0, scale: 1, transition: { type: "spring" as const, stiffness: 150 * energy, damping: 19 + (energy - 1) * 6, mass: 0.9, opacity: { duration: 0.3 } } },
    exit: (d: number) =>
      reduce
        ? { opacity: 0, transition: { duration: 0.3 } }
        : { opacity: 0, x: `${d * -58}%`, rotateY: d * -78, rotateZ: d * -12, scale: 0.86, transition: { duration: 0.5 / energy, ease: [0.5, 0, 0.9, 0.4] as const, opacity: { duration: 0.32 / energy, delay: 0.14 / energy } } },
  };
  const fade = {
    enter: (d: number) => ({ opacity: 0, y: reduce ? 0 : d * 14 }),
    center: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] as const, delay: reduce ? 0 : 0.16 } },
    exit: (d: number) => ({ opacity: 0, y: reduce ? 0 : d * -10, transition: { duration: 0.22 } }),
  };
  const soft = slide.dark ? "rgba(246,243,237,0.68)" : "rgba(21,25,23,0.7)";
  const hair = slide.dark ? "rgba(246,243,237,0.16)" : "rgba(21,25,23,0.14)";

  return (
    <motion.section
      aria-roledescription="Karussell"
      aria-label="Ausgewählte Getränke aus dem Sortiment"
      onKeyDown={onKeyDown}
      initial={false}
      animate={{ backgroundColor: slide.bg, color: slide.fg }}
      transition={{ duration: reduce ? 0.2 : 0.7, ease: [0.22, 1, 0.36, 1] }}
      className="relative isolate overflow-hidden"
      style={{ backgroundColor: slides[0].bg, color: slides[0].fg }}
    >
      {/* Lichtstimmung */}
      <AnimatePresence initial={false}>
        <motion.div key={index} aria-hidden className="pointer-events-none absolute inset-0 -z-10" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.7 }} style={{ background: slide.glow }} />
      </AnimatePresence>

      {/* Hintergrund-Typografie */}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-[13%] -z-10 grid justify-items-center overflow-hidden lg:top-[9%]">
        <AnimatePresence initial={false} custom={dir}>
          <motion.span
            key={index}
            custom={dir}
            initial={reduce ? { opacity: 0 } : { opacity: 0, x: `${dir * 12}%` }}
            animate={{ opacity: 1, x: "0%", transition: { duration: 0.8, ease: [0.22, 1, 0.36, 1] } }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, x: `${dir * -12}%`, transition: { duration: 0.4 } }}
            className="col-start-1 row-start-1 select-none whitespace-nowrap font-serif text-[clamp(6.5rem,27vw,22rem)] italic leading-none tracking-[-0.04em]"
            style={{ color: slide.fg, opacity: 1, WebkitTextFillColor: "transparent", WebkitTextStroke: `1px ${hair}` }}
          >
            {slide.word}
          </motion.span>
        </AnimatePresence>
      </div>

      <div className="container-x grid gap-x-10 pb-14 pt-16 md:pb-20 md:pt-24 lg:grid-cols-12 lg:items-center lg:pb-24">
        {/* Kopf + Produktinfo */}
        <div className="order-2 min-w-0 lg:order-1 lg:col-span-4">
          <p className="eyebrow hidden items-center gap-3 lg:inline-flex" style={{ color: slide.accent }}>
            <span aria-hidden className="h-px w-6" style={{ background: slide.accent }} />
            Aus dem Sortiment
          </p>
          <h2 className="sr-only">Ausgewählte Getränke</h2>

          <div id={`${id}-panel`} role="tabpanel" aria-labelledby={`${id}-tab-${index}`} className="relative mt-2 min-h-[236px] lg:mt-8 lg:min-h-[300px]">
            <AnimatePresence initial={false} custom={dir} mode="wait">
              <motion.div key={index} custom={dir} variants={fade} initial="enter" animate="center" exit="exit">
                <p className="text-[0.74rem] font-bold uppercase tracking-[0.16em]" style={{ color: slide.accent }}>{p.brand}</p>
                <h3 className="mt-3 text-[2.2rem] font-semibold leading-[1] tracking-[-0.035em] sm:text-[2.9rem] lg:text-[3.3rem]">{p.name}</h3>
                <p className="mt-3 font-serif text-[1.25rem] italic leading-snug" style={{ color: soft }}>{slide.line}</p>
                <p className="mt-6 flex flex-wrap items-baseline gap-x-3 gap-y-1 tabular-nums">
                  <span className="text-[1.6rem] font-semibold tracking-[-0.02em]">{formatCents(p.priceCents)}</span>
                  <span className="text-[0.86rem]" style={{ color: soft }}>
                    {packLabel(p)}{p.depositCents !== null && ` · zzgl. ${formatCents(p.depositCents)} Pfand`} · {unitPriceLabel(p)}
                  </span>
                </p>
                <Link
                  href={`/sortiment/${p.slug}`}
                  className={cn("group/sc mt-7 inline-flex h-12 items-center gap-2.5 rounded-[10px] px-6 text-[0.94rem] font-semibold transition-transform active:scale-[0.97]", slide.dark ? "bg-amber text-ink" : "bg-bottle text-ivory")}
                >
                  Produkt ansehen
                  <ArrowRight className="size-[18px] transition-transform duration-500 ease-[var(--ease-premium)] group-hover/sc:translate-x-1" aria-hidden />
                </Link>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* Bühne */}
        <div className="order-1 min-w-0 lg:order-2 lg:col-span-5">
          <motion.div
            drag={reduce ? false : "x"}
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.32}
            dragSnapToOrigin
            onDragEnd={onDragEnd}
            style={{ x: dragX, rotateZ: tilt, touchAction: "pan-y" }}
            className="relative mx-auto h-[340px] w-full max-w-[420px] cursor-grab select-none active:cursor-grabbing sm:h-[440px] lg:h-[560px] [perspective:1100px]"
          >
            <div aria-hidden className="absolute bottom-[5%] left-1/2 h-[7%] w-[46%] -translate-x-1/2 rounded-[50%] blur-[14px]" style={{ background: slide.dark ? "rgba(0,0,0,0.6)" : "rgba(21,25,23,0.22)" }} />
            <AnimatePresence initial={false} custom={dir}>
              <motion.div key={index} custom={dir} variants={bottle} initial="enter" animate="center" exit="exit" className="absolute inset-x-0 bottom-[7%] top-0 flex items-end justify-center will-change-transform [transform-style:preserve-3d]">
                {p.image && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={p.image.src}
                    srcSet={`${p.image.sm} ${p.image.smW}w, ${p.image.md} ${p.image.mdW}w, ${p.image.src} ${p.image.w}w`}
                    sizes="(max-width: 640px) 30vw, 190px"
                    alt={`${p.name} – Produktfoto`}
                    draggable={false}
                    decoding="async"
                    loading={index === 0 ? "lazy" : "eager"}
                    className="pointer-events-none h-full w-auto max-w-full object-contain object-bottom drop-shadow-[0_30px_34px_rgba(0,0,0,0.3)]"
                    style={{ height: `${Math.min(100, (p.heightCm / 31) * 104)}%` }}
                  />
                )}
              </motion.div>
            </AnimatePresence>
          </motion.div>
          <p className="mt-1 text-center text-[0.72rem] font-semibold lg:hidden" style={{ color: soft }}>Wischen zum Blättern</p>
        </div>

        {/* Auswahl + Steuerung */}
        <div className="order-3 mt-8 min-w-0 lg:mt-0 lg:col-span-3">
          <div role="tablist" aria-label="Getränk auswählen" aria-orientation="horizontal" className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 pb-1 lg:mx-0 lg:flex-col lg:gap-0 lg:overflow-visible lg:px-0">
            {slides.map((s, i) => {
              const active = i === index;
              return (
                <button
                  key={s.product.id}
                  ref={(el) => { tabs.current[i] = el; }}
                  id={`${id}-tab-${i}`}
                  role="tab"
                  type="button"
                  aria-selected={active}
                  aria-controls={`${id}-panel`}
                  tabIndex={active ? 0 : -1}
                  onClick={() => select(i)}
                  className={cn(
                    "group/tab relative flex h-11 shrink-0 items-center gap-3 rounded-full border px-4 text-left text-[0.88rem] font-semibold transition-[opacity,border-color] duration-300 lg:h-14 lg:rounded-none lg:border-0 lg:border-b lg:px-0 lg:text-[1.02rem]",
                    active ? "opacity-100" : "opacity-60 hover:opacity-100",
                  )}
                  style={{ borderColor: active ? slide.accent : hair }}
                >
                  <span className="hidden w-6 text-[0.7rem] font-bold tabular-nums tracking-[0.1em] lg:inline" style={{ color: active ? slide.accent : undefined }}>{String(i + 1).padStart(2, "0")}</span>
                  <span className="whitespace-nowrap">{s.product.name}</span>
                </button>
              );
            })}
          </div>

          <div className="mt-6 flex items-center gap-4 lg:mt-8">
            <div className="flex gap-2">
              <NavButton label="Vorheriges Getränk" onClick={() => paginate(-1)} hair={hair}><ArrowLeft className="size-[18px]" aria-hidden /></NavButton>
              <NavButton label="Nächstes Getränk" onClick={() => paginate(1)} hair={hair}><ArrowRight className="size-[18px]" aria-hidden /></NavButton>
            </div>
            <div className="h-px flex-1 overflow-hidden" style={{ background: hair }} aria-hidden>
              <motion.div className="h-full origin-left" style={{ background: slide.accent }} initial={false} animate={{ scaleX: (index + 1) / n }} transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }} />
            </div>
            <p className="text-[0.82rem] font-semibold tabular-nums" aria-hidden>
              {String(index + 1).padStart(2, "0")} <span style={{ color: soft }}>/ {String(n).padStart(2, "0")}</span>
            </p>
          </div>
          <p className="sr-only" role="status" aria-live="polite">{`${index + 1} von ${n}: ${p.name}`}</p>
        </div>
      </div>
    </motion.section>
  );
}

function NavButton({ children, label, onClick, hair }: { children: React.ReactNode; label: string; onClick: () => void; hair: string }) {
  return (
    <button type="button" aria-label={label} onClick={onClick} className="grid size-12 place-items-center rounded-full border transition-[transform,background-color] duration-300 hover:bg-current/10 active:scale-90" style={{ borderColor: hair }}>
      {children}
    </button>
  );
}
