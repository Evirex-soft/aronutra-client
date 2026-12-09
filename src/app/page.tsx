import AboutSection from "@/components/About";
import HeroSection from "@/components/HeroSection";
import BrandStorySection from "@/components/BrandStory";
import HowItWorks from "@/components/HowToSip";
import CollectionDiscovery from "@/components/ProductCarousel";
import FeatureStrip from "@/components/FeatureStrip";
import SingleOrigins from "@/components/SingleOrigins";
import WhyChoose from "@/components/WhyChoose";
import Testimonials from "@/components/Testimonials";
import FAQ from "@/components/FAQ";
import FinalCTA from "@/components/FinalCTA";
import { getProducts } from "@/lib/getProducts";
import { getPackages } from "@/lib/data";
import UpcomingProduct from "@/components/UpcomingProduct";
import FestivalBanner from "@/components/FestivalBanner";
import PopularProducts from "@/components/PopularProducts";
import ReelShowcase from "@/components/ReelShowcase";



export const dynamic = "force-dynamic";

export default async function Home() {
  const [allPackages, allProducts] = await Promise.all([
    getPackages(),
    getProducts(),
  ]);

  const packages = JSON.parse(JSON.stringify(allPackages));
  const products = JSON.parse(JSON.stringify(allProducts));
  const festiveProducts = [...packages, ...products];

  return (
    <main className="min-h-screen bg-bg-light">
      <HeroSection />
      <FestivalBanner products={festiveProducts} />
      {/* HERO SUBTEXT */}
      <ReelShowcase />
      <CollectionDiscovery products={products} />
      <BrandStorySection />
      <FeatureStrip />
      {/* <PopularProducts products={products} /> */}
      {/* <SingleOrigins /> */}
      <AboutSection />
      <WhyChoose />
      <HowItWorks />
      <Testimonials />
      <FAQ />
      {/* <UpcomingProduct /> */}
      <FinalCTA />
    </main>
  )
}
