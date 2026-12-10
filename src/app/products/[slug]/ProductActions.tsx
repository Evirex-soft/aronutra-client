"use client";

import React, { useState, useEffect } from "react";
import { trackEvent, trackCustomEvent, itemsPayload } from "@/lib/metaPixel";
import { Minus, Plus, Heart, ShoppingBag, ArrowRight } from "lucide-react";
import { IProduct } from "@/types/product";
import { useCart } from "@/app/contexts/CartContext";
import { useWishlist } from "@/app/contexts/WishlistContext";
import { toast } from "react-toastify";
import { useRouter } from "next/navigation";
import UnitsLeftBadge, { recordBookingUnits } from "@/components/UnitsLeftBadge";

export default function ProductActions({
    product,
    activeVariant,
    displayWeight,
    displayPrice,
    displayStock
}: {
    product: any;
    activeVariant: any;
    displayWeight: string;
    displayPrice: number;
    displayStock: number;
}) {
    const [quantity, setQuantity] = useState(1);
    const router = useRouter();
    const { buyNow } = useCart();
    const { toggleWishlist, isProductInWishlist } = useWishlist();

    // Meta Pixel: ViewContent once per product / selected size
    useEffect(() => {
        trackEvent(
            "ViewContent",
            itemsPayload([{
                _id: product._id,
                sku: product.sku,
                name: product.name,
                sellingPrice: displayPrice,
                quantity: 1,
                selectedVariantId: activeVariant?._id,
            }])
        );
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [product._id, activeVariant?._id]);

    // Meta Pixel: custom AdLanding event when a visitor arrives from a Meta ad click (fbclid / utm_source)
    useEffect(() => {
        const q = new URLSearchParams(window.location.search);
        if (q.has("fbclid") || /facebook|instagram|meta/i.test(q.get("utm_source") || "")) {
            trackCustomEvent("AdLanding", {
                content_name: product.name,
                content_ids: [product._id],
                utm_campaign: q.get("utm_campaign") || undefined,
            });
        }
    }, [product._id, product.name]);

    const isPackage = product.productType === "PACKAGE";
    const hasVariants = product.variants && product.variants.length > 0;
    const isOutOfStock = displayStock <= 0;

    const handleWeightChange = (weight: string) => {
        setQuantity(1); // Reset quantity when size changes
        router.push(`?weight=${weight}`, { scroll: false });
    };

    const handleShopNow = () => {
        if (isOutOfStock) return;

        const cartItem = activeVariant
            ? {
                ...product,

                sellingPrice: activeVariant.sellingPrice,
                mrp: activeVariant.mrp,
                stockQuantity: activeVariant.stockQuantity,

                selectedVariantId: activeVariant._id,
                selectedWeight: activeVariant.weight,
            }
            : {
                ...product,

                sellingPrice: product.sellingPrice,
                mrp: product.mrp,
                stockQuantity: product.stockQuantity,
            };

        buyNow(cartItem, quantity);
        recordBookingUnits(quantity);
        router.push("/cart-checkout-address");
    };

    return (
        <div className="w-full max-w-sm space-y-4 p-5 sm:p-6 bg-white rounded-2xl text-[#052c22] shadow-xl">

            {/* 1. VARIANT SELECTOR (Only if Single Product) */}
            {hasVariants && (
                <div className="space-y-2">
                    <p className="text-[10px] font-black uppercase tracking-widest text-stone-400">Select Jar Size</p>
                    <div className="flex flex-wrap gap-2">
                        {product.variants.map((v: any) => (
                            <button
                                key={v._id}
                                onClick={() => handleWeightChange(v.weight)}
                                className={`px-4 py-1.5 rounded-full border-2 text-[10px] font-black uppercase transition-all cursor-pointer ${displayWeight === v.weight
                                    ? "border-[#d4af37] bg-[#d4af37] text-[#052c22]"
                                    : "border-stone-100 bg-stone-50 text-stone-400 hover:border-stone-200"
                                    }`}
                            >
                                {v.weight}
                            </button>
                        ))}
                    </div>
                </div>
            )}

            {/* 2. PRICE REFLECTION */}
            <div className="border-y border-stone-100 py-3.5">
                <div className="flex items-center justify-between">
                    <div>
                        <p className="text-[9px] font-black uppercase text-stone-400">Selection</p>
                        <p className="text-xl font-serif">{isPackage ? "Complete Box" : displayWeight}</p>
                    </div>
                    <div className="text-right">
                        <p className="text-[9px] font-black uppercase text-stone-400">Subtotal</p>
                        <p className="text-xl font-medium text-[#d4af37]">₹{(displayPrice * quantity).toLocaleString()}</p>
                    </div>
                </div>
                <div className="mt-2 flex justify-end">
                    <UnitsLeftBadge />
                </div>
            </div>

            {/* 3. QUANTITY SELECTOR */}
            <div className="flex items-center justify-between">
                <span className="text-[10px] font-black uppercase tracking-widest">Quantity</span>
                <div className="flex items-center gap-5 bg-stone-50 px-3.5 py-1.5 rounded-full border border-stone-200">
                    <button onClick={() => setQuantity(q => Math.max(1, q - 1))} className="text-stone-400 hover:text-[#d4af37] cursor-pointer"><Minus size={14} /></button>
                    <span className="font-bold text-base">{quantity}</span>
                    <button
                        onClick={() => setQuantity(q => q + 1)}
                        disabled={quantity >= displayStock}
                        className="text-stone-400 hover:text-[#d4af37] cursor-pointer"
                    >
                        <Plus size={14} />
                    </button>
                </div>
            </div>

            {/* 4. ACTIONS */}
            <div className="space-y-2">
                <button
                    disabled={isOutOfStock}
                    onClick={handleShopNow}
                    className={`w-full py-3.5 rounded-xl font-black uppercase tracking-widest text-[11px] flex items-center justify-center gap-3 transition-all cursor-pointer ${isOutOfStock ? "bg-stone-200 text-stone-400" :
                        "bg-[#052c22] text-white hover:bg-[#d4af37] hover:text-[#052c22]"
                        }`}
                >
                    {isOutOfStock ? "Out of Stock" : <><ShoppingBag size={15} /> Shop Now</>}
                </button>

                <button
                    onClick={() => toggleWishlist(product._id)}
                    className="w-full py-2 text-[10px] font-black uppercase tracking-widest text-stone-400 hover:text-[#d4af37] transition-colors flex items-center justify-center gap-2 cursor-pointer"
                >
                    <Heart size={13} className={isProductInWishlist(product._id) ? "fill-[#d4af37] text-[#d4af37]" : ""} />
                    {isProductInWishlist(product._id) ? "Saved in Wishlist" : "Save for later"}
                </button>
            </div>
        </div>
    );
}