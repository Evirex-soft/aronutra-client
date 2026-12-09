"use client";

import React, { useEffect, useRef } from "react";
import { Compass, ShieldCheck, Heart, Award } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

const features = [
  {
    icon: <Compass className="w-5 h-5" strokeWidth={1.6} />,
    title: "Purely Harvested",
    description: "Collected from trusted natural floral regions",
  },
  {
    icon: <ShieldCheck className="w-5 h-5" strokeWidth={1.6} />,
    title: "Raw & Unprocessed",
    description: "Preserving natural nutrients and enzymes",
  },
  {
    icon: <Heart className="w-5 h-5" strokeWidth={1.6} />,
    title: "Functional Wellness",
    description: "Crafted for healthy daily living",
  },
  {
    icon: <Award className="w-5 h-5" strokeWidth={1.6} />,
    title: "Premium Quality",
    description: "Authentic taste with trusted sourcing",
  },
];

const FeatureStrip: React.FC = () => {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let ctx = gsap.context(() => {
      gsap.fromTo(
        ".feature-item",
        { opacity: 0, y: 15 },
        {
          opacity: 1,
          y: 0,
          stagger: 0.1,
          duration: 1,
          ease: "power2.out",
          scrollTrigger: {
            trigger: containerRef.current,
            start: "top 90%",
          },
        }
      );
    }, containerRef);
    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={containerRef}
      className="bg-[#052c22] py-10 md:py-14 px-4 sm:px-8 lg:px-16"
    >
      <div className="max-w-[1440px] mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 lg:gap-6">
        {features.map((feat, i) => (
          <div
            key={i}
            className="feature-item group flex items-start gap-4 rounded-2xl bg-white/[0.04] p-5 sm:p-6 transition-all duration-500 hover:-translate-y-1 hover:bg-[#1b4332]/55"
          >
            <div className="w-11 h-11 shrink-0 rounded-full bg-[#0a3a2d] flex items-center justify-center text-[#d4af37] group-hover:bg-[#d4af37] group-hover:text-[#052c22] transition-all duration-300">
              {feat.icon}
            </div>
            <div className="space-y-1.5 text-left">
              <h4 className="font-serif text-lg text-white tracking-tight leading-snug group-hover:text-[#d4af37] transition-colors">
                {feat.title}
              </h4>
              <p className="font-sans text-stone-300/75 text-[12.5px] leading-relaxed font-light">
                {feat.description}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default FeatureStrip;
