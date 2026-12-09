"use client";

import { useState, useEffect } from "react";
import SafeImage from "@/components/SafeImage";
import { getLocalProductFallback } from "@/utils/productImage";
import { motion, AnimatePresence } from "framer-motion";

export default function ProductGallery({
    images,
    name,
    productType,
    isBestSeller = false,
}: {
    images: string[];
    name: string;
    productType?: string;
    isBestSeller?: boolean;
}) {
    const fallbackSrc = getLocalProductFallback({ name, productType });
    const displayImages = images && images.length > 0 ? images : [fallbackSrc];
    const [selectedImage, setSelectedImage] = useState(displayImages[0]);
    const [zoomPos, setZoomPos] = useState({ x: 0, y: 0 });
    const [isHovered, setIsHovered] = useState(false);

    // Sync state when images prop changes
    useEffect(() => {
        setSelectedImage(images && images.length > 0 ? images[0] : fallbackSrc);
    }, [images, fallbackSrc]);

    const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
        const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
        // Calculate mouse position in percentage (0 to 100)
        const x = ((e.pageX - left) / width) * 100;
        const y = ((e.pageY - top) / height) * 100;
        setZoomPos({ x, y });
    };

    return (
        <div className="w-full max-w-md lg:max-w-lg mx-auto space-y-3">
            {/* Main Image Viewport */}
            <div
                className="relative h-[260px] sm:h-[320px] lg:h-[340px] w-full rounded-2xl bg-white overflow-hidden shadow-xl border cursor-crosshair"
                onMouseEnter={() => setIsHovered(true)}
                onMouseLeave={() => setIsHovered(false)}
                onMouseMove={handleMouseMove}
            >
                <AnimatePresence mode="wait">
                    <motion.div
                        key={selectedImage}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.3 }}
                        className="w-full h-full"
                        style={{
                            // When hovered, scale the image and shift origin to mouse position
                            transformOrigin: `${zoomPos.x}% ${zoomPos.y}%`,
                            transform: isHovered ? "scale(2)" : "scale(1)",
                            transition: isHovered ? "none" : "transform 0.5s ease-out",
                        }}
                    >
                        <SafeImage
                            src={selectedImage}
                            fallbackSrc={fallbackSrc}
                            alt={name}
                            fill
                            priority
                            className="object-contain p-4 sm:p-5"
                        />
                    </motion.div>
                </AnimatePresence>

                {/* Best Seller Badge */}
                {isBestSeller && (
                    <span className="absolute top-3.5 left-3.5 z-20 inline-block bg-gradient-to-r from-[#d4af37] via-[#f0cf65] to-[#d4af37] text-[#052c22] px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-[0.25em] shadow-[0_8px_20px_rgba(212,175,55,0.4)] pointer-events-none">
                        Best Seller
                    </span>
                )}

                {/* Hint overlay */}
                {!isHovered && (
                    <div className="absolute bottom-3 left-1/2 -translate-x-1/2 bg-black/5 backdrop-blur-md px-3 py-1 rounded-full text-[9px] uppercase tracking-widest text-muted-foreground pointer-events-none">
                        Hover to Zoom
                    </div>
                )}
            </div>

            {/* Thumbnails */}
            {displayImages.length > 1 && (
                <div className="flex gap-2.5 overflow-x-auto py-1 scrollbar-hide">
                    {displayImages.map((image, index) => (
                        <button
                            key={index}
                            onClick={() => setSelectedImage(image)}
                            className={`relative w-14 h-14 sm:w-16 sm:h-16 rounded-xl overflow-hidden border-2 transition-all duration-200 shrink-0 ${selectedImage === image
                                    ? "border-primary scale-105 shadow-md"
                                    : "border-transparent bg-muted/50 hover:bg-muted"
                                }`}
                        >
                            <SafeImage
                                src={image}
                                fallbackSrc={fallbackSrc}
                                alt={`${name}-${index}`}
                                fill
                                className={`object-cover p-1 transition-opacity ${selectedImage === image ? "opacity-100" : "opacity-50"
                                    }`}
                            />
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}