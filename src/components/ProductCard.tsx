"use client";

import React, { useState, MouseEvent } from "react";
import { IProduct } from "@/types/product";
import { useWishlist } from "@/app/contexts/WishlistContext";
import Link from "next/link";
import { Plus, Minus, Heart, ArrowRight } from "lucide-react";
import SafeImage from "@/components/SafeImage";
import { getLocalProductFallback } from "@/utils/productImage";

interface ProductCardProps {
    product: IProduct;
    fromWishlist?: boolean;
}

export function ProductCard({ product }: ProductCardProps) {
    const { toggleWishlist, isProductInWishlist } = useWishlist();

    // Logic to handle Variants vs Fixed Product
    const hasVariants = product.variants && product.variants.length > 0;

    // State: If variants exist, we track the index. If not, we track quantity.
    const [variantIndex, setVariantIndex] = useState(0);
    const [quantity, setQuantity] = useState(1);

    // 1. Determine Display Weight
    const displayWeight = hasVariants
        ? product.variants[variantIndex].weight  // e.g., "250g"
        : `${(product.weight || 0) * quantity}G`; // e.g., "600G"

    // 2. Determine Display Price
    const displayPrice = hasVariants
        ? product.variants[variantIndex].sellingPrice
        : (product.sellingPrice || 0) * quantity;

    const displayMrp = hasVariants
        ? product.variants[variantIndex].mrp
        : (product.mrp || 0) * quantity;

    const discountPercentage =
        displayMrp > displayPrice
            ? Math.round(((displayMrp - displayPrice) / displayMrp) * 100)
            : 0;

    const isInWishlist = product._id ? isProductInWishlist(product._id.toString()) : false;

    const handleWishlistToggle = (e: MouseEvent<HTMLButtonElement>) => {
        e.stopPropagation();
        e.preventDefault();
        if (product._id) toggleWishlist(product._id.toString());
    };

    const handleAdjustment = (e: MouseEvent<HTMLButtonElement>, action: 'add' | 'sub') => {
        e.stopPropagation();
        e.preventDefault();

        if (hasVariants) {
            // Cycle through available variants (e.g., 250g -> 500g)
            if (action === 'add') {
                setVariantIndex((prev) => Math.min(prev + 1, product.variants.length - 1));
            } else {
                setVariantIndex((prev) => Math.max(0, prev - 1));
            }
        } else {
            // Fallback: Multiplier logic for products without variants
            if (action === 'add') {
                setQuantity((q) => q + 1);
            } else {
                setQuantity((q) => Math.max(1, q - 1));
            }
        }
    };

    // URL Construction: Pass the weight/variant selected to the detail page
    const detailUrl = `/products/${product.slug}?${hasVariants
        ? `weight=${product.variants[variantIndex].weight}`
        : `qty=${quantity}`
        }`;

    return (
        <Link href={detailUrl} className="group block h-full">
            <div className="relative flex h-full flex-col items-center bg-[#1b4332] rounded-[1.5rem] p-4 sm:p-5 transition-all duration-700 hover:bg-[#0d3d32] hover:shadow-[0_30px_60px_-15px_rgba(0,0,0,0.4)] border border-white/5 overflow-hidden">

                {/* Top Bar: Tag & Wishlist */}
                <div className="w-full flex items-center justify-between mb-2">
                    <span className="bg-[#b4d3b2] text-[#052c22] text-[9px] font-black px-2.5 py-0.5 rounded-full uppercase tracking-tighter">
                        {product.productType === "PACKAGE" ? "Special Pack" : "Pure Natural"}
                    </span>

                    <button
                        onClick={handleWishlistToggle}
                        aria-label="Toggle wishlist"
                        className="z-30 text-white/35 hover:text-[#d4af37] transition-colors cursor-pointer"
                    >
                        <Heart size={17} className={isInWishlist ? "fill-[#d4af37] text-[#d4af37]" : ""} />
                    </button>
                </div>

                {/* Header Section */}
                <div className="text-center mb-3 w-full">
                    {product.sku && (
                        <div className="inline-block border border-white/15 rounded-full px-2.5 py-0.5 mb-1.5">
                            <span className="text-white/45 text-[8px] font-bold tracking-[0.2em] uppercase">
                                {product.sku}
                            </span>
                        </div>
                    )}
                    <h3 className="text-white text-lg sm:text-xl font-serif tracking-tight leading-snug line-clamp-2 min-h-[2.75rem]">
                        {product.name}
                    </h3>
                </div>

                {/* Centered Image */}
                <div className="relative w-[160px] h-[160px] sm:w-[180px] sm:h-[180px] shrink-0 mb-3 transition-transform duration-1000 group-hover:scale-110">
                    <SafeImage
                        src={product.images?.[0]}
                        fallbackSrc={getLocalProductFallback(product)}
                        alt={product.name}
                        fill
                        className="object-contain"
                        sizes="180px"
                    />
                </div>

                {/* Interactive Area */}
                <div className="w-full mt-auto flex flex-col items-center gap-2.5">

                    {/* Weight & Price Selector */}
                    <div className="flex items-center justify-between w-full bg-white/5 rounded-xl p-1.5 border border-white/10">
                        <button
                            onClick={(e) => handleAdjustment(e, 'sub')}
                            aria-label="Decrease weight or quantity"
                            className="w-7 h-7 flex items-center justify-center bg-white/5 rounded-lg hover:bg-[#d4af37] hover:text-[#052c22] transition-all text-white/60 cursor-pointer"
                        >
                            <Minus size={12} />
                        </button>

                        <div className="text-center px-1">
                            <div className="flex items-baseline justify-center gap-1.5">
                                <span className="text-sm sm:text-base font-black text-[#d4af37] tracking-tight">
                                    ₹ {displayPrice.toLocaleString()}
                                </span>

                                {displayMrp > displayPrice && (
                                    <span className="text-[11px] text-white/35 line-through">
                                        ₹ {displayMrp.toLocaleString()}
                                    </span>
                                )}
                            </div>

                            <div className="mt-0.5 flex items-center justify-center gap-2 text-[10px]">
                                <span className="font-semibold text-white/90 tracking-wide">
                                    {displayWeight}
                                </span>
                                {displayMrp > displayPrice && (
                                    <span className="font-semibold uppercase tracking-wide text-[#b4d3b2]">
                                        Save {discountPercentage}%
                                    </span>
                                )}
                            </div>
                        </div>

                        <button
                            onClick={(e) => handleAdjustment(e, 'add')}
                            aria-label="Increase weight or quantity"
                            className="w-7 h-7 flex items-center justify-center bg-white/5 rounded-lg hover:bg-[#d4af37] hover:text-[#052c22] transition-all text-white/60 cursor-pointer"
                        >
                            <Plus size={12} />
                        </button>
                    </div>

                    {/* Shop Now Button */}
                    <div className="w-full py-2.5 rounded-full text-[10px] font-black uppercase tracking-[0.18em] transition-all duration-500 flex items-center justify-center gap-2 bg-white text-[#052c22] group-hover:bg-[#d4af37] shadow-lg">
                        View Details <ArrowRight size={12} />
                    </div>

                    {/* Subtle Subtext */}
                    <p className="text-white/25 text-[8px] font-bold tracking-widest uppercase text-center px-2 truncate max-w-full">
                        {product.harvestRegion || "Sourced from Nature"}
                    </p>
                </div>
            </div>
        </Link>
    );
}