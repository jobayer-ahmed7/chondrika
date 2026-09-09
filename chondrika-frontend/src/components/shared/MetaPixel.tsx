"use client";

import { useEffect, Suspense, useRef } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { useSession } from "next-auth/react";
import Script from "next/script";

/**
 * Fires PageView on client-side route changes within CommonLayout.
 * Excludes /admin and /customer dashboard routes as a safety net.
 */
function MetaPixelPageView() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const isFirstMount = useRef(true);

  useEffect(() => {
    // Strict exclusion: no tracking on admin or customer dashboard routes
    if (
      pathname?.startsWith("/admin") ||
      pathname?.startsWith("/customer")
    ) {
      return;
    }

    // Skip the first mount to avoid double-firing with the init script
    if (isFirstMount.current) {
      isFirstMount.current = false;
      return;
    }
    if (typeof window !== "undefined" && window.fbq) {
      window.fbq("track", "PageView");
    }
  }, [pathname, searchParams]);

  return null;
}

/**
 * Passes Advanced Matching user data to Meta Pixel when user is logged in.
 * This significantly improves Event Match Quality (EMQ) score.
 */
function MetaPixelAdvancedMatching() {
  const { data: session } = useSession();
  const pixelId = process.env.NEXT_PUBLIC_META_PIXEL_ID;
  const hasInitialized = useRef(false);

  useEffect(() => {
    if (!pixelId || !session?.user || hasInitialized.current) return;
    if (typeof window === "undefined" || !window.fbq) return;

    const userData: Record<string, string> = {};

    if (session.user.email) {
      userData.em = session.user.email.toLowerCase().trim();
    }

    if (session.user.name) {
      const parts = session.user.name.trim().split(/\s+/);
      if (parts[0]) userData.fn = parts[0].toLowerCase();
      if (parts.length > 1) {
        userData.ln = parts.slice(1).join(" ").toLowerCase();
      }
    }

    if (session.user.id) {
      userData.external_id = session.user.id;
    }

    // Country is always Bangladesh for Chondrika customers
    userData.country = "bd";

    if (Object.keys(userData).length > 0) {
      window.fbq("init", pixelId, userData);
      hasInitialized.current = true;
    }
  }, [session, pixelId]);

  return null;
}

/**
 * Meta Pixel initialization and tracking component.
 * Must ONLY be rendered inside (CommonLayout) to prevent tracking on dashboard routes.
 *
 * Three-layer exclusion enforcement:
 * 1. Layout boundary: This component lives in (CommonLayout)/layout.tsx only
 * 2. pixel.ts guard: isExcludedRoute() blocks /admin and /customer
 * 3. This component: MetaPixelPageView also checks both paths
 */
export default function MetaPixel() {
  const pixelId = process.env.NEXT_PUBLIC_META_PIXEL_ID;

  if (!pixelId) {
    return null;
  }

  return (
    <>
      {/* Meta Pixel Base Script */}
      <Script
        id="meta-pixel-init"
        strategy="afterInteractive"
        dangerouslySetInnerHTML={{
          __html: `
            if(!window.__fbq_initialized){
              window.__fbq_initialized = true;
              !function(f,b,e,v,n,t,s)
              {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
              n.callMethod.apply(n,arguments):n.queue.push(arguments)};
              if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
              n.queue=[];t=b.createElement(e);t.async=!0;
              t.src=v;s=b.getElementsByTagName(e)[0];
              s.parentNode.insertBefore(t,s)}(window, document,'script',
              'https://connect.facebook.net/en_US/fbevents.js');
              fbq('init', '${pixelId}');
              if (!window.location.pathname.startsWith('/admin') && !window.location.pathname.startsWith('/customer')) {
                fbq('track', 'PageView');
              }
            }
          `,
        }}
      />
      {/* Advanced Matching: passes user data when logged in */}
      <MetaPixelAdvancedMatching />
      {/* Route Change PageView Tracker */}
      <Suspense fallback={null}>
        <MetaPixelPageView />
      </Suspense>
      {/* Fallback for browsers with JavaScript disabled */}
      <noscript>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          height="1"
          width="1"
          style={{ display: "none" }}
          src={`https://www.facebook.com/tr?id=${pixelId}&ev=PageView&noscript=1`}
          alt=""
        />
      </noscript>
    </>
  );
}
