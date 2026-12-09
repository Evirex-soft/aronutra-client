"use client";

import React, { useState } from "react";

interface ExpandableDescriptionProps {
  text?: string;
  maxChars?: number;
  className?: string;
}

export default function ExpandableDescription({
  text = "",
  maxChars = 75,
  className = "",
}: ExpandableDescriptionProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  if (!text) return null;

  const needsTruncation = text.length > maxChars;
  const truncatedText = needsTruncation
    ? `${text.slice(0, text.lastIndexOf(" ", maxChars) > 0 ? text.lastIndexOf(" ", maxChars) : maxChars).trimEnd()}...`
    : text;

  return (
    <>
      {/* Desktop / Tablet: Full description */}
      <p className={`hidden md:block ${className}`}>{text}</p>

      {/* Smaller Devices: Truncated with clickable more / less */}
      <p className={`md:hidden ${className}`}>
        {isExpanded || !needsTruncation ? text : truncatedText}
        {needsTruncation && (
          <button
            type="button"
            onClick={() => setIsExpanded((prev) => !prev)}
            aria-expanded={isExpanded}
            className="ml-1.5 inline font-medium not-italic underline underline-offset-4 hover:opacity-80 focus:outline-none [-webkit-tap-highlight-color:transparent] transition-opacity cursor-pointer"
          >
            {isExpanded ? "less" : "more"}
          </button>
        )}
      </p>
    </>
  );
}
