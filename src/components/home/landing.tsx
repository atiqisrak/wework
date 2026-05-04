"use client";

import Image from "next/image";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { LoginForm } from "@/components/auth/login-form";
import { SiteFooter } from "@/components/site-footer";
import { Button } from "@/components/ui/button";
import type { UserRole } from "@/lib/mock-users";
import { cn } from "@/lib/utils";

/** Ambient clips crossfade; the hidden layer always holds the next URL (preloaded). */
const AMBIENT_VIDEOS = [
  "https://videos.pexels.com/video-files/3251737/3251737-uhd_3840_2160_25fps.mp4",
  "https://videos.pexels.com/video-files/6803596/6803596-uhd_4096_2160_25fps.mp4",
  "https://videos.pexels.com/video-files/34626856/14675479_3840_2160_24fps.mp4",
] as const;

const VIDEO_ROTATE_MS = 20000;

function waitCanPlay(video: HTMLVideoElement): Promise<void> {
  if (video.readyState >= HTMLMediaElement.HAVE_FUTURE_DATA) {
    return Promise.resolve();
  }
  return new Promise((resolve) => {
    const done = () => {
      video.removeEventListener("canplaythrough", done);
      video.removeEventListener("error", err);
      resolve();
    };
    const err = () => {
      video.removeEventListener("canplaythrough", done);
      video.removeEventListener("error", err);
      resolve();
    };
    video.addEventListener("canplaythrough", done, { once: true });
    video.addEventListener("error", err, { once: true });
  });
}

type LandingProps = {
  initialRole?: UserRole;
  initialEmployeeId?: string;
};

export function Landing({
  initialRole = "employee",
  initialEmployeeId = "",
}: LandingProps) {
  const [role, setRole] = useState<UserRole>(initialRole);
  const [reduceMotion, setReduceMotion] = useState(false);

  const n = AMBIENT_VIDEOS.length;
  /** Which slot (0 or 1) is visually on top with full opacity. */
  const [frontSlot, setFrontSlot] = useState<0 | 1>(0);
  /** Index in `AMBIENT_VIDEOS` shown on the front slot after the last completed transition. */
  const [displayIdx, setDisplayIdx] = useState(0);

  const ref0 = useRef<HTMLVideoElement>(null);
  const ref1 = useRef<HTMLVideoElement>(null);
  const swapping = useRef(false);

  const src0 = AMBIENT_VIDEOS[frontSlot === 0 ? displayIdx : (displayIdx + 1) % n];
  const src1 = AMBIENT_VIDEOS[frontSlot === 1 ? displayIdx : (displayIdx + 1) % n];

  const crossfade = useCallback(async () => {
    if (reduceMotion || n <= 1 || swapping.current) return;
    const hiddenSlot = (1 - frontSlot) as 0 | 1;
    const hidden = hiddenSlot === 0 ? ref0.current : ref1.current;
    const oldFront = frontSlot === 0 ? ref0.current : ref1.current;
    if (!hidden || !oldFront) return;
    swapping.current = true;
    try {
      hidden.muted = true;
      await waitCanPlay(hidden);
      hidden.currentTime = 0;
      await hidden.play().catch(() => undefined);
      setFrontSlot(hiddenSlot);
      oldFront.pause();
      setDisplayIdx((d) => (d + 1) % n);
    } finally {
      swapping.current = false;
    }
  }, [displayIdx, frontSlot, n, reduceMotion]);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    queueMicrotask(() => setReduceMotion(mq.matches));
    const onChange = () => setReduceMotion(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    if (reduceMotion || n <= 1) return;
    const id = window.setInterval(() => {
      void crossfade();
    }, VIDEO_ROTATE_MS);
    return () => window.clearInterval(id);
  }, [crossfade, n, reduceMotion]);

  useEffect(() => {
    if (reduceMotion) return;
    const v = ref0.current;
    if (!v) return;
    void v.play().catch(() => undefined);
  }, [reduceMotion]);

  const title = useMemo(
    () => (role === "hr" ? "HR" : "Employee"),
    [role]
  );

  return (
    <div className="relative flex min-h-dvh flex-1 flex-col">
      <div
        className="pointer-events-none absolute inset-0 -z-10 overflow-hidden bg-background"
        aria-hidden
      >
        <div className="absolute inset-0 bg-gradient-to-b from-background/20 via-background/70 to-background" />
        {!reduceMotion ? (
          <div className="absolute inset-0">
            <div
              className={cn(
                "absolute inset-0 transition-opacity duration-[900ms] ease-out",
                frontSlot === 0
                  ? "opacity-[0.22] dark:opacity-[0.15]"
                  : "opacity-0"
              )}
            >
              <video
                ref={ref0}
                className="h-full w-full object-cover"
                muted
                playsInline
                loop
                preload="auto"
                src={src0}
              />
            </div>
            <div
              className={cn(
                "absolute inset-0 transition-opacity duration-[900ms] ease-out",
                frontSlot === 1
                  ? "opacity-[0.22] dark:opacity-[0.15]"
                  : "opacity-0"
              )}
            >
              <video
                ref={ref1}
                className="h-full w-full object-cover"
                muted
                playsInline
                loop
                preload="auto"
                src={src1}
              />
            </div>
          </div>
        ) : null}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_-20%,hsl(var(--primary)/0.12),transparent)]" />
      </div>

      <div className="flex flex-1 flex-col items-center justify-center px-4 py-12 sm:px-6">
        <div className="flex w-full max-w-[min(100%,380px)] flex-col items-center gap-12">
          <Image
            src="/logo.svg"
            alt="WeWork"
            width={280}
            height={56}
            priority
            className="h-auto w-full max-w-[240px] drop-shadow-sm"
          />

          <div className="relative w-full">
            <div
              aria-hidden
              className="pointer-events-none absolute -inset-px rounded-2xl bg-gradient-to-br from-primary/25 via-transparent to-chart-2/20 opacity-80 blur-sm"
            />
            <div className="relative overflow-hidden rounded-2xl border border-border/50 bg-background/55 shadow-xl backdrop-blur-xl dark:bg-background/35">
              <div className="absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-foreground/15 to-transparent" />
              <div className="p-6 sm:p-7">
                <div className="mb-6 flex justify-center gap-1 rounded-full bg-muted/40 p-1">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className={cn(
                      "h-9 flex-1 rounded-full px-3 text-xs font-medium transition-all",
                      role === "employee"
                        ? "bg-background text-foreground shadow-sm"
                        : "text-muted-foreground hover:text-foreground"
                    )}
                    onClick={() => setRole("employee")}
                  >
                    Employee
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className={cn(
                      "h-9 flex-1 rounded-full px-3 text-xs font-medium transition-all",
                      role === "hr"
                        ? "bg-background text-foreground shadow-sm"
                        : "text-muted-foreground hover:text-foreground"
                    )}
                    onClick={() => setRole("hr")}
                  >
                    HR
                  </Button>
                </div>
                <LoginForm
                  key={role}
                  role={role}
                  title={title}
                  initialEmployeeId={initialEmployeeId}
                  variant="embedded"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      <p className="border-t border-border/60 bg-muted/15 py-2.5 text-center text-xs text-muted-foreground">
       2026 © WeWork | Chromatics AI LLC
      </p>
      <SiteFooter />
    </div>
  );
}
