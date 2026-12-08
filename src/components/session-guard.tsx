"use client";

import { useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  endSessionAction,
  touchSessionAction,
} from "@/app/actions/auth";
import { SESSION_MAX_AGE_SEC } from "@/lib/auth-constants";

const TAB_FLAG = "drop_auth_tab";
const IDLE_MS = SESSION_MAX_AGE_SEC * 1000;
const TOUCH_THROTTLE_MS = 60 * 1000;

type Props = {
  signedIn: boolean;
};

/**
 * - 10 dk hareketsizlikte oturumu kapatır
 * - Sekme/sayfa kapanıp tekrar açılınca (sessionStorage yok) profilden düşürür
 */
export function SessionGuard({ signedIn }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const lastActivity = useRef(Date.now());
  const lastTouch = useRef(0);
  const ending = useRef(false);

  useEffect(() => {
    if (!signedIn) {
      try {
        sessionStorage.removeItem(TAB_FLAG);
      } catch {
        /* ignore */
      }
      return;
    }

    const params = new URLSearchParams(window.location.search);
    const freshAuth = params.get("auth") === "1";
    let tabFlag = false;
    try {
      tabFlag = sessionStorage.getItem(TAB_FLAG) === "1";
    } catch {
      tabFlag = false;
    }

    const kick = async (reason: "idle" | "closed") => {
      if (ending.current) return;
      ending.current = true;
      try {
        sessionStorage.removeItem(TAB_FLAG);
      } catch {
        /* ignore */
      }
      await endSessionAction();
      const next = encodeURIComponent(pathname || "/account");
      router.replace(`/login?next=${next}&reason=${reason}`);
      router.refresh();
    };

    if (!tabFlag && !freshAuth) {
      void kick("closed");
      return;
    }

    try {
      sessionStorage.setItem(TAB_FLAG, "1");
    } catch {
      /* ignore */
    }

    if (freshAuth) {
      params.delete("auth");
      const qs = params.toString();
      const clean = `${window.location.pathname}${qs ? `?${qs}` : ""}`;
      window.history.replaceState({}, "", clean);
    }

    const markActivity = () => {
      lastActivity.current = Date.now();
      const now = Date.now();
      if (now - lastTouch.current >= TOUCH_THROTTLE_MS) {
        lastTouch.current = now;
        void touchSessionAction();
      }
    };

    const onVisibility = () => {
      if (document.visibilityState === "visible") {
        markActivity();
      }
    };

    const events: (keyof WindowEventMap)[] = [
      "pointerdown",
      "keydown",
      "scroll",
      "touchstart",
    ];
    for (const event of events) {
      window.addEventListener(event, markActivity, { passive: true });
    }
    document.addEventListener("visibilitychange", onVisibility);

    markActivity();

    const idleTimer = window.setInterval(() => {
      if (document.visibilityState === "hidden") {
        // Gizli sekmede de süre işler (AFK)
      }
      if (Date.now() - lastActivity.current >= IDLE_MS) {
        void kick("idle");
      }
    }, 15_000);

    return () => {
      window.clearInterval(idleTimer);
      for (const event of events) {
        window.removeEventListener(event, markActivity);
      }
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [signedIn, pathname, router]);

  return null;
}
