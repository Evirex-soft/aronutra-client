"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight } from "lucide-react";
import { IProduct } from "@/types/product";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

interface CollectionDiscoveryProps {
  products?: IProduct[];
}

const FULL_DESCRIPTION =
  "Experience India's finest collection of 12 handcrafted raw honey varieties. Each expression captures a unique floral ecosystem, preserved in its most authentic, potent state for the modern connoisseur.";

const SHORT_DESCRIPTION =
  "Experience India's finest collection of 12 handcrafted raw honey varieties...";

export default function CollectionDiscovery({ products: _products }: CollectionDiscoveryProps) {
  const heroRef = useRef<HTMLDivElement | null>(null);
  const [isExpanded, setIsExpanded] = useState(false);

  useEffect(() => {
    let ctx = gsap.context(() => {
      if (heroRef.current) {
        gsap.fromTo(
          ".hero-reveal",
          { opacity: 0, y: 40 },
          {
            opacity: 1,
            y: 0,
            stagger: 0.15,
            duration: 1.4,
            ease: "expo.out",
            scrollTrigger: {
              trigger: heroRef.current,
              start: "top 80%",
              toggleActions: "play none none none",
            },
          }
        );
      }
    }, heroRef);
    return () => ctx.revert();
  }, []);

  return (
    <section id="discovery" className="py-14 md:py-20 px-4 sm:px-6 lg:px-16 bg-[#052c22] overflow-hidden">
      <div className="max-w-[1440px] mx-auto">

        {/* White Rounded Border Card on Green Background */}
        <div
          ref={heroRef}
          className="relative rounded-[2rem] sm:rounded-[2.5rem] lg:rounded-[3rem] bg-white border border-[#d4af37]/30 shadow-[0_35px_90px_-20px_rgba(0,0,0,0.45)] p-6 pt-10 sm:p-10 sm:pt-12 md:p-14 lg:p-20"
        >
          {/* Top Edge Center Best Seller Tag (No Reveal Animation) */}
          <div className="pointer-events-none absolute -top-4 inset-x-0 flex justify-center z-20">
            <span className="pointer-events-auto inline-block whitespace-nowrap bg-gradient-to-r from-[#d4af37] via-[#f0cf65] to-[#d4af37] text-[#052c22] px-7 py-2 rounded-full text-[11px] font-black uppercase tracking-[0.3em] shadow-[0_12px_30px_rgba(212,175,55,0.45)] ring-2 ring-white">
              Best Seller
            </span>
          </div>

          {/* Editorial Layout Wrapper */}
          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 xl:gap-20 items-center">

            {/* Image Side: Aligned at the top on smaller devices, left on desktop */}
            <div className="lg:col-span-7 hero-reveal">
              <div className="relative group cursor-pointer overflow-hidden rounded-[1.75rem] lg:rounded-[2.25rem]">
                <img
                  src="/images/packet.webp"
                  alt="Signature Collection Packaging"
                  className="block w-full h-auto object-contain transition-transform duration-[2s] ease-out group-hover:scale-105"
                />
              </div>
            </div>

            {/* Text Side: The Invitation */}
            <div className="lg:col-span-5 flex flex-col items-center lg:items-start text-center lg:text-left space-y-8">
              <div className="space-y-4">
                <span className="hero-reveal block text-[10px] font-black uppercase tracking-[0.45em] text-[#9A7E27]">
                  Luxury Wellness
                </span>

                <h2 className="hero-reveal font-serif text-[#052c22] tracking-tight">
                  <span className="block text-4xl sm:text-5xl lg:text-6xl leading-[1.05]">
                    Discover the
                  </span>
                  <span className="italic font-light text-stone-400 whitespace-nowrap block text-2xl sm:text-3xl lg:text-[32px] xl:text-4xl leading-[1.15] mt-1">
                    Signature 12 Flavours
                  </span>
                </h2>
              </div>

              <div className="hero-reveal">
                {/* Desktop / Tablet: Full description */}
                <p className="hidden md:block font-sans text-base md:text-lg text-stone-600 max-w-md leading-relaxed font-light">
                  {FULL_DESCRIPTION}
                </p>

                {/* Smaller Devices: Truncated with clickable more / less */}
                <p className="md:hidden font-sans text-base text-stone-600 max-w-md leading-relaxed font-light">
                  {isExpanded ? FULL_DESCRIPTION : SHORT_DESCRIPTION}
                  <button
                    type="button"
                    onClick={() => setIsExpanded((prev) => !prev)}
                    aria-expanded={isExpanded}
                    className="ml-1.5 inline font-medium text-stone-600 underline underline-offset-4 hover:text-stone-900 focus:outline-none [-webkit-tap-highlight-color:transparent] transition-colors cursor-pointer"
                  >
                    {isExpanded ? "less" : "more"}
                  </button>
                </p>
              </div>

              <div className="hero-reveal pt-2">
                <Link
                  href="/collection"
                  className="group relative inline-flex items-center justify-center gap-3 px-10 py-4.5 rounded-full overflow-hidden bg-[#052c22] text-white shadow-[0_15px_35px_rgba(5,44,34,0.2)] transition-all duration-500 hover:shadow-[0_20px_40px_rgba(212,175,55,0.28)]"
                >
                  <div className="absolute inset-0 w-0 bg-[#d4af37] transition-all duration-500 ease-out group-hover:w-full" />
                  <span className="relative z-10 text-[10px] font-black uppercase tracking-[0.35em] group-hover:text-[#052c22] transition-colors duration-500">
                    Enter The Collection
                  </span>
                  <ArrowRight
                    size={15}
                    className="relative z-10 transition-all duration-500 group-hover:translate-x-1 group-hover:text-[#052c22]"
                  />
                </Link>
              </div>
            </div>

          </div>
        </div>
      </div>
    </section>
  );
}