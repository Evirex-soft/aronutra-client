import { getProductBySlug, getProducts } from "@/lib/getProducts"
import { notFound } from "next/navigation"
import { FaStar, FaLeaf } from "react-icons/fa"
import { Truck, RotateCcw, ShieldCheck, Award, MapPin, Droplets } from "lucide-react"
import ReviewCard from "./ReviewCard";
import reviewsData from "@/lib/reviewsData";
import ProductActions from "./ProductActions";
import ProductGallery from "./ProductGallery";
import SafeImage from "@/components/SafeImage";
import { getLocalProductFallback } from "@/utils/productImage";

export const dynamic = "force-dynamic";

export default async function ProductDetailPage({
  params,
  searchParams
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ weight?: string }>
}) {
  const resolvedParams = await params;
  const resolvedSearch = await searchParams;

  // 1. Fetch data from DB
  const rawProduct = await getProductBySlug(resolvedParams.slug);
  if (!rawProduct) notFound();

  // Serialize to plain JSON for Client Components
  const product = JSON.parse(JSON.stringify(rawProduct));
  const allProducts = JSON.parse(JSON.stringify(await getProducts()));

  const isPackage = product.productType === "PACKAGE";
  const hasVariants = product.variants && product.variants.length > 0;

  // 2. Logic: Determine active data source
  // If Single Product (has variants): use selected weight from URL or first variant
  // If Package: use top-level fields
  const activeVariant = hasVariants
    ? (product.variants.find((v: any) => v.weight === resolvedSearch.weight) || product.variants[0])
    : null;

  const displayPrice = activeVariant ? activeVariant.sellingPrice : product.sellingPrice;
  const displayMrp = activeVariant ? activeVariant.mrp : product.mrp;
  const displayWeight = activeVariant ? activeVariant.weight : `${product.weight}g`;
  const displayStock = activeVariant ? activeVariant.stockQuantity : product.stockQuantity;

  const listify = (str: string) => str ? str.split('\n').filter(line => line.trim() !== '') : [];

  const renderSpecsCard = (className: string) => (
    <div className={`${className} grid-cols-1 sm:grid-cols-2 gap-4 p-4 sm:p-5 bg-white/5 rounded-2xl border border-white/10`}>
      <div className="space-y-1">
        <p className="text-[10px] uppercase text-[#d4af37] font-bold tracking-wider">Harvest Region</p>
        <p className="text-xs sm:text-sm text-white/85 flex items-start gap-2 leading-snug">
          <MapPin size={14} className="shrink-0 mt-0.5 text-[#d4af37]" />
          <span>{product.harvestRegion}</span>
        </p>
      </div>
      <div className="space-y-1">
        <p className="text-[10px] uppercase text-[#d4af37] font-bold tracking-wider">Floral Source</p>
        <p className="text-xs sm:text-sm text-white/85 flex items-start gap-2 leading-snug">
          <Droplets size={14} className="shrink-0 mt-0.5 text-[#d4af37]" />
          <span>{product.floralSource}</span>
        </p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#052c22] text-[#FDFCF8] font-sans">
      <main className="max-w-[1400px] mx-auto px-5 sm:px-8 lg:px-16 pt-24 pb-16">

        {/* TOP SECTION: FITS WITHIN h-screen ON DESKTOP */}
        <div className="lg:min-h-[calc(100vh-7rem)] grid lg:grid-cols-12 gap-8 lg:gap-12 items-center">

          {/* LEFT: SMALLER IMAGE GALLERY + HARVEST/FLORAL SPECS BELOW */}
          <div className="lg:col-span-6 space-y-5">
            <ProductGallery
              images={product.images || []}
              name={product.name}
              productType={product.productType}
              isBestSeller={isPackage || product.isFeatured}
            />

            {/* Specs Grid Aligned Below Image on Desktop */}
            {renderSpecsCard("hidden lg:grid max-w-md lg:max-w-lg mx-auto")}
          </div>

          {/* RIGHT: CONTENT & ACTIONS */}
          <div className="lg:col-span-6 space-y-5">
            <header className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-8 h-px bg-[#d4af37]" />
                <span className="text-[10px] font-black uppercase tracking-[0.4em] text-[#d4af37]">
                  {isPackage ? "The Complete Ritual" : product.floralSource || "Pure Monofloral"}
                </span>
              </div>
              <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-serif leading-[1.1] tracking-tight">
                {product.name}
              </h1>
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex text-[#d4af37] gap-1">
                  {[...Array(5)].map((_, i) => <FaStar key={i} className="w-3 h-3 fill-current" />)}
                </div>
                <span className="text-white/60 text-[10px] uppercase font-bold tracking-widest">
                  Premium Grade
                </span>
                <span className="text-white/25">•</span>
                <span className="text-[#d4af37] text-[10px] uppercase font-black tracking-widest">
                  5.2k Reviewed
                </span>
              </div>
            </header>

            <div className="space-y-2">
              <div className="flex items-baseline gap-3">
                <span className="text-3xl font-light">₹{displayPrice.toLocaleString()}</span>
                {displayMrp > displayPrice && (
                  <span className="text-lg text-white/30 line-through">₹{displayMrp.toLocaleString()}</span>
                )}
              </div>
              <p className="text-white/70 font-light leading-relaxed italic text-sm sm:text-base line-clamp-3">
                &quot;{product.shortDescription}&quot;
              </p>
            </div>

            {/* REAL Product Actions - Handles variant switching and quantity */}
            <ProductActions
              product={product}
              activeVariant={activeVariant}
              displayWeight={displayWeight}
              displayPrice={displayPrice}
              displayStock={displayStock}
            />

            {/* Specs Grid Aligned Under Booking Card on Mobile */}
            {renderSpecsCard("grid lg:hidden")}

            {/* Standard Trust Badges */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
              {[{ icon: <ShieldCheck size={16} />, text: "100% Natural" }, { icon: <Award size={16} />, text: "Lab Tested" }, { icon: <Truck size={16} />, text: "Free Shipping" }, { icon: <RotateCcw size={16} />, text: "Pure Quality" }].map((item, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <span className="text-[#d4af37]">{item.icon}</span>
                  <span className="text-[9px] font-bold uppercase tracking-widest text-white/60">{item.text}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* MIDDLE SECTION: BUNDLE CONTENTS (Only for Packages) */}
        {isPackage && (
          <div className="mt-16 border-t border-white/10 pt-14">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-5xl font-serif text-[#d4af37]">Inside the Collection</h2>
              <p className="mt-3 text-white/40 uppercase tracking-widest text-xs font-bold">Varieties included in this treasury</p>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6">
              {allProducts.filter((p: any) => p.productType === "SINGLE").slice(0, 12).map((honey: any) => (
                <div key={honey._id} className="group flex flex-col items-center text-center space-y-3">
                  <div className="w-24 h-24 bg-white rounded-full p-3.5 flex items-center justify-center transition-transform group-hover:scale-110 shadow-xl overflow-hidden">
                    <SafeImage
                      src={honey.images?.[0]}
                      fallbackSrc={getLocalProductFallback(honey)}
                      alt={honey.name}
                      width={100}
                      height={100}
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-widest text-white/80">{honey.name.replace('Aronutra ', '')}</p>
                    <p className="text-[9px] text-[#d4af37] font-bold">50G JAR</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* LOWER SECTION: BENEFITS & USAGE (Always visible) */}
        <div className="mt-16 grid md:grid-cols-3 gap-12 border-t border-white/10 pt-14">
          <div>
            <h3 className="text-[#d4af37] font-serif text-2xl mb-6">Health Benefits</h3>
            <ul className="space-y-4">
              {listify(product.benefits).map((benefit: string, i: number) => (
                <li key={i} className="flex gap-3 text-sm text-white/70 leading-relaxed">
                  <FaLeaf className="text-[#d4af37] mt-1 shrink-0" size={12} />
                  {benefit}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="text-[#d4af37] font-medium text-2xl mb-6">Usage & Purity</h3>
            <div className="space-y-8">
              <div>
                <p className="text-[10px] uppercase font-bold tracking-[0.2em] text-white/40 mb-3">Ingredients</p>
                <div className="text-sm text-white/70 leading-relaxed space-y-2">
                  {(product.ingredients || "100% Pure Honey")
                    .split(/([.:])/) // Split by . or : and keep the character
                    .reduce((acc: string[], current: any, i: any, arr: any) => {
                      // This logic joins the text back with its punctuation
                      if (i % 2 === 0) {
                        const nextPunc = arr[i + 1] || "";
                        acc.push(current + nextPunc);
                      }
                      return acc;
                    }, [])
                    .map((line: any, index: any) => (
                      line.trim() && (
                        <span key={index} className="block">
                          {line.trim()}
                        </span>
                      )
                    ))}
                </div>
              </div>
              <div>
                <p className="text-[10px] uppercase font-bold tracking-[0.2em] text-white/40 mb-3">Usage Instructions</p>
                <p className="text-sm text-white/70 leading-relaxed whitespace-pre-line">{product.usageInstructions}</p>
              </div>
            </div>
          </div>
          <div>
            <h3 className="text-[#d4af37] font-serif text-2xl mb-6">Storage</h3>
            <p className="text-sm text-white/70 mb-8 leading-relaxed italic">{product.storageInstructions}</p>
            <div className="bg-[#d4af37]/10 p-6 rounded-lg border border-[#d4af37]/20">
              <p className="text-[#d4af37] text-xs font-bold uppercase mb-2">Certification</p>
              <p className="text-sm text-white/60">{product.certification || "Lab tested for 100% purity. No added sugar or preservatives."}</p>
            </div>
          </div>
        </div>

        {/* REVIEWS SECTION */}
        <section className="mt-16 pt-14 border-t border-white/5">
          <div className="text-center mb-12">
            <h2 className="text-4xl md:text-6xl font-serif text-white">Customer Reviews</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {reviewsData.map((review, index) => (
              <ReviewCard key={index} {...review} />
            ))}
          </div>
        </section>
      </main>
    </div>
  )
}