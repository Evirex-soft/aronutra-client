"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { IProduct } from "@/types/product";
import { useCart, CartItem } from "@/app/contexts/CartContext";
import SafeImage from "@/components/SafeImage";
import { getLocalProductFallback } from "@/utils/productImage";

interface PopularProductsProps {
  products?: IProduct[];
}

interface SoloFallbackItem {
  _id: string;
  name: string;
  subtitle: string;
  slug: string;
  sellingPrice: number;
  mrp: number;
  stockQuantity: number;
  images: string[];
  isFallback: true;
}

const FALLBACK_SOLO_PRODUCTS: SoloFallbackItem[] = [
  {
    _id: "solo-wayanad",
    name: "Wayanadan Wild Forest Honey",
    subtitle: "Single Origin",
    slug: "",
    sellingPrice: 590,
    mrp: 890,
    stockQuantity: 10,
    images: ["/images/products/wayanad.png"],
    isFallback: true,
  },
  {
    _id: "solo-berry",
    name: "Wild Berry Blossom Raw Honey",
    subtitle: "Single Origin",
    slug: "",
    sellingPrice: 499,
    mrp: 750,
    stockQuantity: 10,
    images: ["/images/products/berry.png"],
    isFallback: true,
  },
  {
    _id: "solo-eucalyptus",
    name: "Nilgiris Eucalyptus Raw Honey",
    subtitle: "Single Origin",
    slug: "",
    sellingPrice: 450,
    mrp: 699,
    stockQuantity: 10,
    images: ["/images/products/eucalyptus.png"],
    isFallback: true,
  },
  {
    _id: "solo-acacia",
    name: "Kashmiri Acacia Raw Honey",
    subtitle: "Single Origin",
    slug: "",
    sellingPrice: 549,
    mrp: 820,
    stockQuantity: 10,
    images: ["/images/products/acacia.png"],
    isFallback: true,
  },
  {
    _id: "solo-thulasi",
    name: "Sacred Thulasi Herbal Honey",
    subtitle: "Single Origin",
    slug: "",
    sellingPrice: 479,
    mrp: 720,
    stockQuantity: 10,
    images: ["/images/products/thulasi.png"],
    isFallback: true,
  },
  {
    _id: "solo-multiflora",
    name: "Himalayan Multiflora Raw Honey",
    subtitle: "Single Origin",
    slug: "",
    sellingPrice: 429,
    mrp: 650,
    stockQuantity: 10,
    images: ["/images/products/multiflora.png"],
    isFallback: true,
  },
];

const isFallbackSolo = (
  product: IProduct | SoloFallbackItem
): product is SoloFallbackItem =>
  "isFallback" in product && product.isFallback === true;

const formatCurrency = (amount: number) =>
  `₹${amount.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

export default function PopularProducts({ products = [] }: PopularProductsProps) {
  const { addToCart } = useCart();
  const router = useRouter();

  const soloProducts = useMemo(() => {
    const singles = products.filter(
      (p) => !p.productType || p.productType === "SINGLE"
    );

    if (singles.length === 0) {
      return FALLBACK_SOLO_PRODUCTS;
    }

    const sorted = [...singles].sort((a, b) => {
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

    return sorted.slice(0, 6);
  }, [products]);

  const handleAddToCart = (product: IProduct | SoloFallbackItem) => {
    if (isFallbackSolo(product)) {
      router.push("/collection");
      return;
    }

    const activeVariant =
      product.variants && product.variants.length > 0
        ? product.variants[0]
        : null;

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

    addToCart(cartItem, 1);
  };

  return (
    <section
      id="popular-products"
      className="py-14 md:py-20 px-4 sm:px-6 lg:px-16 bg-[#FCFBFA]"
    >
      <div className="max-w-[1160px] mx-auto">
        {/* Centered Header */}
        <div className="flex flex-col items-center text-center mb-10 md:mb-12 space-y-2.5">
          <span className="font-sans text-[10px] font-black uppercase tracking-[0.45em] text-[#9A7E27]">
            Top Sellers
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-[46px] text-[#052c22] leading-[1.08] tracking-tight">
            Most Popular Products
          </h2>
        </div>

        {/* Small Solo Product Cards Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 sm:gap-5 lg:gap-6">
          {soloProducts.map((product) => {
            const isFallback = isFallbackSolo(product);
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
            const subtitle = isFallback
              ? product.subtitle
              : product.floralSource || product.harvestRegion || "Single Origin";

            return (
              <div
                key={product._id || product.name}
                className="group relative flex flex-col bg-white rounded-2xl border border-stone-200/80 overflow-hidden shadow-[0_12px_30px_-12px_rgba(5,44,34,0.08)] hover:shadow-[0_22px_48px_-12px_rgba(5,44,34,0.16)] hover:border-[#d4af37]/50 transition-all duration-500"
              >
                {/* Product Image */}
                <Link
                  href={productHref}
                  className="relative h-48 sm:h-60 lg:h-64 bg-[#F6F4EF] overflow-hidden block"
                >
                  {discountPercentage > 0 && (
                    <span className="absolute top-2.5 left-2.5 sm:top-3 sm:left-3 z-10 inline-flex items-center bg-[#052c22] text-[#d4af37] px-2.5 py-0.5 rounded-full text-[10px] font-black tracking-wider shadow-sm">
                      -{discountPercentage}%
                    </span>
                  )}

                  <SafeImage
                    src={product.images?.[0]}
                    fallbackSrc={getLocalProductFallback(product)}
                    alt={product.name}
                    fill
                    sizes="(max-width: 768px) 50vw, 33vw"
                    className="object-contain p-1.5 sm:p-2 transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                </Link>

                {/* Compact Card Body */}
                <div className="p-3.5 sm:p-4 flex flex-col flex-1 justify-between gap-2.5">
                  <div className="space-y-1">
                    <Link href={productHref} className="block">
                      <h3 className="font-serif text-sm sm:text-base text-[#052c22] leading-snug line-clamp-2 group-hover:text-[#9A7E27] transition-colors">
                        {product.name}
                      </h3>
                    </Link>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-stone-400 truncate">
                      {subtitle}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2.5 border-t border-stone-100">
                    <div className="flex flex-col sm:flex-row sm:items-baseline sm:gap-1.5">
                      <span className="text-sm sm:text-base font-bold text-[#052c22] tracking-tight">
                        {formatCurrency(displayPrice)}
                      </span>
                      {displayMrp > displayPrice && (
                        <span className="text-[10px] sm:text-xs text-stone-400 line-through">
                          {formatCurrency(displayMrp)}
                        </span>
                      )}
                    </div>

                    <button
                      type="button"
                      disabled={isOutOfStock}
                      onClick={() => handleAddToCart(product)}
                      className="inline-flex items-center justify-center px-3 sm:px-3.5 py-1.5 rounded-full bg-[#052c22] text-white hover:bg-[#d4af37] hover:text-[#052c22] disabled:opacity-40 disabled:cursor-not-allowed text-[10px] font-black uppercase tracking-[0.12em] transition-all duration-300 cursor-pointer shrink-0 active:scale-95"
                    >
                      <span>{isOutOfStock ? "Sold Out" : "Cart"}</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* View All Products CTA */}
        <div className="mt-10 md:mt-12 flex justify-center">
          <Link
            href="/collection"
            className="inline-flex items-center justify-center px-8 py-3.5 rounded-full bg-[#052c22] text-white text-[10px] font-black uppercase tracking-[0.25em] hover:bg-[#d4af37] hover:text-[#052c22] transition-all duration-300 shadow-[0_12px_30px_rgba(5,44,34,0.18)]"
          >
            View All Products
          </Link>
        </div>
      </div>
    </section>
  );
}
