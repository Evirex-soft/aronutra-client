"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ArrowLeft, ArrowRight, Volume2, VolumeX } from "lucide-react";

export interface ReelItem {
  id: string;
  handle: string;
  poster: string;
  /** Add your hosted reel video URL here (e.g. Cloudinary / S3 MP4 URL) */
  videoSrc?: string;
  instagramUrl?: string;
}

const REELS_DATA: ReelItem[] = [
  {
    id: "reel-1",
    handle: "@aronutra_wellness",
    poster: "/images/ritual.png",
    videoSrc: "",
    instagramUrl: "https://www.instagram.com/aronutra_wellness",
  },
  {
    id: "reel-2",
    handle: "@aronutra_wellness",
    poster: "/images/about_img.png",
    videoSrc: "",
    instagramUrl: "https://www.instagram.com/aronutra_wellness",
  },
  {
    id: "reel-3",
    handle: "@aronutra_wellness",
    poster: "/images/wellness.webp",
    videoSrc: "",
    instagramUrl: "https://www.instagram.com/aronutra_wellness",
  },
  {
    id: "reel-4",
    handle: "@aronutra_wellness",
    poster: "/images/nourish.png",
    videoSrc: "",
    instagramUrl: "https://www.instagram.com/aronutra_wellness",
  },
  {
    id: "reel-5",
    handle: "@aronutra_wellness",
    poster: "/images/wayanad.png",
    videoSrc: "",
    instagramUrl: "https://www.instagram.com/aronutra_wellness",
  },
];

interface ReelShowcaseProps {
  reels?: ReelItem[];
}

function getCircularOffset(index: number, active: number, total: number) {
  let offset = index - active;
  if (offset > Math.floor(total / 2)) offset -= total;
  if (offset < -Math.floor(total / 2)) offset += total;
  return offset;
}

export default function ReelShowcase({ reels = REELS_DATA }: ReelShowcaseProps) {
  const total = reels.length;
  const initialIndex = Math.floor(total / 2);
  const maxVisibleOffset = total >= 5 ? 2 : 1;

  const [activeIndex, setActiveIndex] = useState(initialIndex);
  const [prevIndex, setPrevIndex] = useState(initialIndex);
  const [isPausedByUser, setIsPausedByUser] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [isInView, setIsInView] = useState(false);

  const sectionRef = useRef<HTMLElement | null>(null);
  const videoRefs = useRef<Record<string, HTMLVideoElement | null>>({});
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setIsInView(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsInView(entry.isIntersecting);
      },
      { threshold: 0.35 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (total === 0) return;
    const activeReel = reels[activeIndex];
    if (!activeReel) return;

    Object.entries(videoRefs.current).forEach(([id, video]) => {
      if (!video) return;
      if (id !== activeReel.id) {
        if (!video.paused) video.pause();
        return;
      }

      video.muted = isMuted;

      if (isInView && !isPausedByUser) {
        const playPromise = video.play();
        if (playPromise !== undefined) {
          playPromise.catch(() => {
            video.muted = true;
            setIsMuted(true);
            video.play().catch(() => {});
          });
        }
      } else if (!video.paused) {
        video.pause();
      }
    });
  }, [activeIndex, isInView, isMuted, isPausedByUser, reels, total]);

  if (total === 0) return null;

  const goToIndex = (nextIndex: number) => {
    const normalized = ((nextIndex % total) + total) % total;
    if (normalized === activeIndex) return;
    setPrevIndex(activeIndex);
    setActiveIndex(normalized);
    setIsPausedByUser(false);
  };

  const handlePrev = () => goToIndex(activeIndex - 1);
  const handleNext = () => goToIndex(activeIndex + 1);

  const handleCardClick = (reel: ReelItem, index: number, offset: number) => {
    if (offset !== 0) {
      goToIndex(index);
      return;
    }

    if (reel.videoSrc) {
      const video = videoRefs.current[reel.id];
      if (!video) return;

      if (video.paused) {
        setIsPausedByUser(false);
        video.muted = isMuted;
        video.play().catch(() => {});
      } else {
        setIsPausedByUser(true);
        video.pause();
      }
      return;
    }

    if (reel.instagramUrl) {
      window.open(reel.instagramUrl, "_blank", "noopener,noreferrer");
    }
  };

  const toggleMute = (e: React.MouseEvent, reelId: string) => {
    e.stopPropagation();
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    const video = videoRefs.current[reelId];
    if (video) {
      video.muted = nextMuted;
    }
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const diff = touchStartX.current - endX;
    touchStartX.current = null;

    if (Math.abs(diff) > 40) {
      if (diff > 0) handleNext();
      else handlePrev();
    }
  };

  return (
    <section
      ref={sectionRef}
      id="community-reels"
      className="relative py-12 md:py-16 px-4 sm:px-6 lg:px-16 overflow-hidden bg-[#052c22]"
    >
      {/* Subtle Center Green Glow Keeping #052c22 Edges Seamless */}
      <div className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[780px] h-[520px] rounded-full bg-[#1b4332]/45 blur-[130px]" />

      <div className="relative z-10 max-w-[1440px] mx-auto">
        {/* Header Block */}
        <div className="flex flex-col items-center text-center max-w-3xl mx-auto mb-8 md:mb-10 space-y-4">
          <span className="font-sans text-[10px] font-black uppercase tracking-[0.5em] text-[#d4af37]">
            Community in Motion
          </span>
          <h2 className="text-4xl sm:text-6xl lg:text-7xl font-serif text-white leading-[1] tracking-tighter">
            Stories From{" "}
            <span className="italic font-light text-stone-300">Our Circle</span>
          </h2>
          <p className="font-sans text-stone-300/80 text-base md:text-lg leading-relaxed font-light max-w-2xl">
            Watch how our community unboxes, pours, and weaves AroNutra raw honey
            into their everyday wellness rituals.
          </p>
        </div>

        <div
          className="relative flex items-center justify-center"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          {/* Left Arrow */}
          <button
            type="button"
            onClick={handlePrev}
            aria-label="Previous reel"
            className="absolute left-2 sm:left-6 lg:left-12 z-40 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-black/35 backdrop-blur-md border border-white/25 text-white flex items-center justify-center hover:bg-[#d4af37] hover:text-[#052c22] hover:border-[#d4af37] transition-all duration-300 cursor-pointer"
          >
            <ArrowLeft size={16} />
          </button>

          {/* Stacked 9:16 Reels Stage */}
          <div className="relative w-full max-w-[1000px] h-[340px] sm:h-[390px] md:h-[430px] lg:h-[460px] flex items-center justify-center">
            {reels.map((reel, index) => {
              const offset = getCircularOffset(index, activeIndex, total);
              const prevOffset = getCircularOffset(index, prevIndex, total);
              const isWrapping = Math.abs(offset - prevOffset) > maxVisibleOffset;

              const absOffset = Math.abs(offset);
              const isVisible = absOffset <= maxVisibleOffset;
              const isCenter = offset === 0;

              const translateXPercent =
                offset === 0
                  ? 0
                  : offset * (absOffset === 1 ? 58 : 54);
              const scale =
                offset === 0 ? 1 : absOffset === 1 ? 0.85 : 0.72;
              const zIndex = 30 - absOffset * 10;

              return (
                <div
                  key={reel.id}
                  onClick={() => handleCardClick(reel, index, offset)}
                  style={{
                    transform: `translateX(${translateXPercent}%) scale(${scale})`,
                    zIndex,
                    opacity: isVisible ? 1 : 0,
                    pointerEvents: isVisible ? "auto" : "none",
                    transitionDuration: isWrapping ? "0ms" : "500ms",
                  }}
                  className={`absolute w-[185px] sm:w-[215px] md:w-[235px] lg:w-[255px] aspect-[9/16] rounded-2xl overflow-hidden cursor-pointer bg-[#0a3a2d] transition-[transform,opacity,box-shadow] ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    isCenter
                      ? "shadow-[0_30px_80px_rgba(0,0,0,0.65)] ring-1 ring-white/20"
                      : "shadow-[0_20px_50px_rgba(0,0,0,0.45)]"
                  }`}
                >
                  {reel.videoSrc ? (
                    <video
                      ref={(el) => {
                        videoRefs.current[reel.id] = el;
                      }}
                      src={`${reel.videoSrc}#t=0.1`}
                      poster={reel.poster}
                      muted={isMuted}
                      playsInline
                      loop
                      preload={isCenter ? "auto" : "metadata"}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <Image
                      src={reel.poster}
                      alt={reel.handle}
                      fill
                      sizes="(max-width: 640px) 185px, 255px"
                      className="object-cover"
                    />
                  )}

                  {/* Green/Dark Dimming Tint on Side Cards */}
                  <div
                    className={`absolute inset-0 transition-opacity duration-500 pointer-events-none ${
                      offset === 0
                        ? "opacity-0"
                        : absOffset === 1
                          ? "bg-[#052c22]/45 opacity-100"
                          : "bg-[#052c22]/75 opacity-100"
                    }`}
                  />

                  {/* Audio Mute/Unmute Toggle on Center Card (when videoSrc is set) */}
                  {isCenter && reel.videoSrc && (
                    <button
                      type="button"
                      onClick={(e) => toggleMute(e, reel.id)}
                      aria-label={isMuted ? "Unmute reel" : "Mute reel"}
                      className="absolute top-3.5 right-3.5 z-20 w-8 h-8 rounded-full bg-black/50 backdrop-blur-md text-white flex items-center justify-center hover:bg-black/75 transition-colors cursor-pointer"
                    >
                      {isMuted ? <VolumeX size={14} /> : <Volume2 size={14} />}
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          {/* Right Arrow */}
          <button
            type="button"
            onClick={handleNext}
            aria-label="Next reel"
            className="absolute right-2 sm:right-6 lg:right-12 z-40 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-black/35 backdrop-blur-md border border-white/25 text-white flex items-center justify-center hover:bg-[#d4af37] hover:text-[#052c22] hover:border-[#d4af37] transition-all duration-300 cursor-pointer"
          >
            <ArrowRight size={16} />
          </button>
        </div>
      </div>
    </section>
  );
}
