"use client";

import { useEffect, useState } from "react";
import {
  buildAmazonUrl,
  detectUserAmazonRegion,
  type AmazonLinkSpec,
  type AmazonStoreRegion,
} from "@/lib/amazon";

interface AmazonButtonProps extends AmazonLinkSpec {
  label?: string;
  compact?: boolean;
  className?: string;
  liveUrl?: string | null;
  livePrice?: string | null;
  isLiveES?: boolean;
  outOfStock?: boolean;
  regionOverride?: AmazonStoreRegion;
}

export default function AmazonButton({
  queryES,
  queryUS,
  asinES,
  asinUS,
  label,
  compact = false,
  className = "",
  liveUrl,
  livePrice,
  isLiveES = false,
  outOfStock = false,
  regionOverride,
}: AmazonButtonProps) {
  const [detectedRegion, setDetectedRegion] = useState<AmazonStoreRegion>("ES");

  useEffect(() => {
    setDetectedRegion(detectUserAmazonRegion());
    const onChange = (e: Event) => {
      const detail = (e as CustomEvent<AmazonStoreRegion>).detail;
      if (detail === "ES" || detail === "US") setDetectedRegion(detail);
    };
    window.addEventListener("mpa-region-change", onChange);
    return () => window.removeEventListener("mpa-region-change", onChange);
  }, []);

  const region = regionOverride || detectedRegion;
  const useLiveES = region === "ES" && isLiveES;
  const href =
    useLiveES && liveUrl
      ? liveUrl
      : buildAmazonUrl({ queryES, queryUS, asinES, asinUS }, region);
  const storeName = region === "ES" ? "Amazon España" : "Amazon USA/Latam";

  let buttonText = label || `Ver en ${storeName}`;
  if (!label) {
    if (useLiveES && outOfStock) {
      buttonText = "Ver disponibilidad en Amazon.es";
    } else if (useLiveES && livePrice) {
      buttonText = `Ver en Amazon.es · ${livePrice}`;
    } else {
      buttonText = `Ver precio en ${storeName}`;
    }
  }

  return (
    <a
      href={href}
      target="_blank"
      rel="nofollow sponsored noopener noreferrer"
      className={`inline-flex items-center justify-center gap-2 rounded-full bg-[#261810] font-extrabold text-[#faf3ec] shadow-sm transition-all hover:-translate-y-0.5 hover:bg-[#3d281c] ${
        compact ? "px-4 py-2 text-xs" : "px-5 py-3 text-xs sm:text-sm"
      } ${className}`}
    >
      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#e8c39e] text-[10px] font-black text-[#261810]">
        →
      </span>
      <span>{buttonText}</span>
    </a>
  );
}
