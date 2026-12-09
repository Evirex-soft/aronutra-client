"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { IProduct } from "@/types/product";
import { useCart, CartItem } from "@/app/contexts/CartContext";
import { recordBookingUnits } from "@/components/UnitsLeftBadge";
import SafeImage from "@/components/SafeImage";
import { getLocalProductFallback } from "@/utils/productImage";

interface FestivalBannerProps {
  products?: IProduct[];
}

interface FestiveFallbackItem {
  _id: string;
  name: string;
  slug: string;
  sellingPrice: number;
  mrp: number;
  stockQuantity: number;
  images: string[];
  productType: string;
  isFallback: true;
}

const FALLBACK_TREATS: FestiveFallbackItem[] = [
  {
    _id: "fallback-signature-box",
    name: "Signature 12 Flavours Gift Box Christmas and New Year Treats",
    slug: "",
    sellingPrice: 1590,
    mrp: 2590,
    stockQuantity: 10,
    images: ["/images/packet.webp"],
    productType: "PACKAGE",
    isFallback: true,
  },
  {
    _id: "fallback-wayanad-honey",
    name: "Wayanadan Wild Forest Honey Christmas and New Year Treats",
    slug: "",
    sellingPrice: 799,
    mrp: 1100,
    stockQuantity: 10,
    images: ["/images/products/wayanad.png"],
    productType: "SINGLE",
    isFallback: true,
  },
  {
    _id: "fallback-berry-honey",
    name: "Wild Berry Blossom Raw Honey Christmas and New Year Treats",
    slug: "",
    sellingPrice: 590,
    mrp: 890,
    stockQuantity: 10,
    images: ["/images/products/berry.png"],
    productType: "SINGLE",
    isFallback: true,
  },
];

const MARQUEE_ITEMS = [
  "Christmas and New Year Special Offer",
  "Limited Edition Festive Gift Boxes",
  "Special Festive Savings While Stocks Last",
  "Bulk Gifting Available",
  "100% Pure Raw Indian Honey",
];

const isFallbackProduct = (
  product: IProduct | FestiveFallbackItem
): product is FestiveFallbackItem =>
  "isFallback" in product && product.isFallback === true;

const formatCurrency = (amount: number) =>
  `₹${amount.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

export default function FestivalBanner({ products = [] }: FestivalBannerProps) {
  const { buyNow } = useCart();
  const router = useRouter();

  const featuredTreats = useMemo(() => {
    if (!products || products.length === 0) {
      return FALLBACK_TREATS;
    }

    const sorted = [...products].sort((a, b) => {
      const aIsPackage = a.productType === "PACKAGE" ? 1 : 0;
      const bIsPackage = b.productType === "PACKAGE" ? 1 : 0;
      if (aIsPackage !== bIsPackage) return bIsPackage - aIsPackage;

      const aFeatured = a.isFeatured ? 1 : 0;
      const bFeatured = b.isFeatured ? 1 : 0;
      if (aFeatured !== bFeatured) return bFeatured - aFeatured;

      const aPrice = a.variants?.[0]?.sellingPrice ?? a.sellingPrice ?? 0;
      const aMrp = a.variants?.[0]?.mrp ?? a.mrp ?? 0;
      const bPrice = b.variants?.[0]?.sellingPrice ?? b.sellingPrice ?? 0;
      const bMrp = b.variants?.[0]?.mrp ?? b.mrp ?? 0;

      const aDiscount = aMrp > aPrice ? (aMrp - aPrice) / aMrp : 0;
      const bDiscount = bMrp > bPrice ? (bMrp - bPrice) / bMrp : 0;
      return bDiscount - aDiscount;
    });

    return sorted.slice(0, 3);
  }, [products]);

  const handleShopNow = (product: IProduct | FestiveFallbackItem) => {
    if (isFallbackProduct(product)) {
      router.push("/collection");
      return;
    }

    const hasVariants = product.variants && product.variants.length > 0;
    const activeVariant = hasVariants ? product.variants[0] : null;

    const cartItem: CartItem = activeVariant
      ? {
          ...product,
          sellingPrice: activeVariant.sellingPrice,
          mrp: activeVariant.mrp,
          stockQuantity: activeVariant.stockQuantity,
          selectedVariantId: (activeVariant as { _id?: string })._id,
          selectedWeight: activeVariant.weight,
          quantity: 1,
        }
      : {
          ...product,
          sellingPrice: product.sellingPrice,
          mrp: product.mrp,
          stockQuantity: product.stockQuantity,
          quantity: 1,
        };

    buyNow(cartItem, 1);
    recordBookingUnits(1);
    router.push("/cart-checkout-address");
  };

  return (
    <section
      id="festival-banner"
      className="relative bg-[#052c22] text-white overflow-hidden"
    >
      {/* Moving Christmas Offer Red Strip */}
      <div className="relative z-20 w-full bg-[#B91C1C] text-white py-2.5 sm:py-3 overflow-hidden shadow-md">
        <div className="animate-festival-marquee items-center">
          {[0, 1].map((dupIdx) => (
            <div key={dupIdx} className="flex items-center shrink-0">
              {MARQUEE_ITEMS.map((item, idx) => (
                <span
                  key={`${dupIdx}-${idx}`}
                  className="inline-flex items-center px-5 sm:px-7 text-[10px] sm:text-[11px] font-black uppercase tracking-[0.26em] whitespace-nowrap"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-white/80 mr-5 sm:mr-7 shrink-0" />
                  {item}
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Blurred Banner Background with Bottom #052c22 Fade */}
      <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
        <Image
          src="/images/banner.jpg"
          alt=""
          fill
          sizes="100vw"
          className="object-cover blur-[2px] scale-105"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(to bottom, rgba(0, 0, 0, 0.22) 0%, rgba(0, 0, 0, 0.22) 55%, rgba(5, 44, 34, 0.5) 82%, #052c22 100%)",
          }}
        />
      </div>

      <div className="relative z-10 max-w-[1160px] mx-auto px-4 sm:px-6 lg:px-16 py-14 md:py-20">
        {/* Header Row */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10 md:mb-12">
          <div className="space-y-3 text-center lg:text-left">
            <span className="inline-block bg-[#B91C1C] text-white px-3.5 py-1 rounded-full font-sans text-[10px] font-black uppercase tracking-[0.3em] shadow-[0_8px_24px_rgba(185,28,28,0.35)]">
              Limited Festive Edition
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-[46px] text-white leading-[1.08] tracking-tight">
              Christmas and New Year{" "}
              <span className="italic font-light text-white/80">Treats</span>
            </h2>
            <p className="font-sans text-sm sm:text-base text-white/75 font-light max-w-xl mx-auto lg:mx-0 leading-relaxed">
              Special Edition Christmas and New Year Gift Boxes. Available while stocks last.
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center justify-center lg:justify-end gap-3 shrink-0">
            <Link
              href="/collection"
              className="inline-flex items-center justify-center px-5 py-2.5 rounded-full border border-white/35 text-white text-[10px] font-bold uppercase tracking-[0.2em] hover:bg-white hover:text-[#052c22] transition-all duration-300"
            >
              Explore All
            </Link>
            <a
              href="https://api.whatsapp.com/send?phone=917306288233&text=Hi%20AroNutra%2C%20I%27m%20interested%20in%20Christmas%20and%20New%20Year%20Bulk%20Gifting."
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center px-5 py-2.5 rounded-full bg-[#B91C1C] text-white text-[10px] font-bold uppercase tracking-[0.2em] hover:bg-white hover:text-[#B91C1C] transition-all duration-300 shadow-[0_10px_28px_rgba(185,28,28,0.4)]"
            >
              <span>Bulk Gifting</span>
            </a>
          </div>
        </div>

        {/* 3-Card Offer Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5 lg:gap-6">
          {featuredTreats.map((product) => {
            const isFallback = isFallbackProduct(product);
            const activeVariant =
              !isFallback && product.variants && product.variants.length > 0
                ? product.variants[0]
                : null;

            const displayPrice = activeVariant
              ? activeVariant.sellingPrice
              : product.sellingPrice || 0;
            const displayMrp = activeVariant
              ? activeVariant.mrp
              : product.mrp || 0;
            const displayStock = activeVariant
              ? activeVariant.stockQuantity
              : product.stockQuantity ?? 0;

            const discountPercentage =
              displayMrp > displayPrice
                ? Math.round(((displayMrp - displayPrice) / displayMrp) * 100)
                : 0;

            const productHref = product.slug
              ? `/products/${product.slug}`
              : "/collection";
            const isOutOfStock = !isFallback && displayStock <= 0;

            return (
              <div
                key={product._id || product.name}
                className="group relative flex flex-col bg-white rounded-2xl border border-white/20 overflow-hidden shadow-[0_18px_45px_-12px_rgba(0,0,0,0.35)] hover:shadow-[0_24px_60px_-12px_rgba(0,0,0,0.5)] transition-all duration-500"
              >
                {/* Product Image */}
                <Link
                  href={productHref}
                  className="relative h-44 sm:h-48 lg:h-52 bg-[#FCFBFA] overflow-hidden block"
                >
                  {discountPercentage > 0 && (
                    <span className="absolute top-3 left-3 z-10 inline-flex items-center bg-[#B91C1C] text-white px-2.5 py-1 rounded-full text-[10px] font-black tracking-wider shadow-[0_4px_14px_rgba(185,28,28,0.35)]">
                      -{discountPercentage}%
                    </span>
                  )}

                  <SafeImage
                    src={product.images?.[0]}
                    fallbackSrc={getLocalProductFallback(product)}
                    alt={product.name}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-contain p-4 transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                </Link>

                {/* Card Body */}
                <div className="p-4 sm:p-5 flex flex-col flex-1 justify-between gap-3.5 bg-white">
                  <Link href={productHref} className="block">
                    <h3 className="font-serif text-base sm:text-lg text-[#052c22] leading-snug line-clamp-2 group-hover:text-[#B91C1C] transition-colors">
                      {product.name}
                    </h3>
                  </Link>

                  <div className="flex items-center justify-between gap-2 pt-3 border-t border-stone-100">
                    <div className="flex flex-wrap items-baseline gap-1.5">
                      <span className="text-base font-bold text-[#052c22] tracking-tight">
                        {formatCurrency(displayPrice)}
                      </span>
                      {displayMrp > displayPrice && (
                        <span className="text-xs text-stone-400 line-through">
                          {formatCurrency(displayMrp)}
                        </span>
                      )}
                    </div>

                    <button
                      type="button"
                      disabled={isOutOfStock}
                      onClick={() => handleShopNow(product)}
                      className="inline-flex items-center justify-center px-4 py-2 rounded-full bg-[#B91C1C] text-white hover:bg-[#052c22] disabled:opacity-40 disabled:cursor-not-allowed text-[10px] font-black uppercase tracking-[0.14em] transition-all duration-300 cursor-pointer shrink-0 active:scale-95 shadow-[0_4px_14px_rgba(185,28,28,0.25)]"
                    >
                      <span>{isOutOfStock ? "Sold Out" : "Shop Now"}</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
