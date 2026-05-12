"use client";
import { assets } from "@/assets/assets";
import {
  ArrowRightIcon,
  ChevronRightIcon,
  Sparkles,
  Truck,
} from "lucide-react";
import Image from "next/image";
import CategoriesSection from "./CategoriesSection";
import Link from "next/link";

const Hero = () => {
  const currency = process.env.NEXT_PUBLIC_CURRENCY_SYMBOL || "$";

  return (
    <section className="mx-4 sm:mx-6 overflow-hidden" aria-label="Hero Section">
      <div className="flex max-xl:flex-col gap-8 max-w-7xl mx-auto my-6 sm:my-10">
        <div className="relative flex-1 flex flex-col bg-gradient-to-br from-[#D9ECD0] to-[#c7e4b9] rounded-[2.5rem] xl:min-h-[500px] group overflow-hidden border border-green-200/40 shadow-xl">
          <div className="absolute top-[-10%] right-[-10%] w-64 h-64 bg-white/20 blur-3xl rounded-full" />
          <div className="absolute bottom-[-10%] left-[-10%] w-48 h-48 bg-green-800/5 blur-3xl rounded-full" />

          <div className="p-8 sm:p-16 lg:p-20 z-10 flex flex-col h-full justify-center">
            <h1 className="text-4xl sm:text-6xl lg:text-7xl leading-[1.05] font-black text-slate-900 max-w-2xl tracking-tight italic-not-italic">
              Products you&apos;ll{" "}
              <span className="text-green-800 relative">
                love.
                <svg
                  className="absolute -bottom-2 left-0 w-full"
                  viewBox="0 0 100 10"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M0 5 Q 25 0 50 5 T 100 5"
                    stroke="#166534"
                    strokeWidth="2"
                    fill="transparent"
                  />
                </svg>
              </span>
              <br />
              <span className="opacity-90">Prices you&apos;ll trust.</span>
            </h1>

            <div className="mt-10 flex items-center gap-4">
              <div className="size-14 rounded-2xl bg-white flex items-center justify-center shadow-lg border border-green-100 rotate-3 group-hover:rotate-0 transition-transform duration-500">
                <Sparkles size={26} className="text-green-700 animate-pulse" />
              </div>
              <div>
                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-green-900/60 leading-none mb-1">
                  Starts from
                </p>
                <p className="text-4xl font-black text-slate-900 tracking-tighter">
                  <span className="text-xl align-top mr-0.5">{currency}</span>
                  4.90
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col md:flex-row xl:flex-col gap-6 w-full xl:max-w-[400px]">
          <div className="flex-1 flex items-center justify-between bg-gradient-to-br from-[#FFE3C2] to-[#ffdaae] rounded-[2.5rem] p-8 group border border-orange-200/50 hover:shadow-xl transition-all duration-500 relative overflow-hidden">
            <div className="z-10">
              <h2 className="text-3xl font-black text-slate-900 leading-[0.9] mb-4">
                Best <br /> <span className="text-[#943d00]/80">Products</span>
              </h2>
              <Link
                href="/shop"
                className="inline-flex items-center gap-2 font-black text-xs uppercase tracking-widest text-[#943d00] group-hover:gap-4 transition-all"
              >
                View more <ArrowRightIcon size={16} />
              </Link>
            </div>
            <Image
              className="w-36 group-hover:scale-110 group-hover:rotate-12 transition-all duration-700 drop-shadow-2xl z-0"
              src={assets.hero_product_img1}
              alt="Best Seller"
              priority
            />
          </div>

          <div className="flex-1 flex items-center justify-between bg-gradient-to-br from-[#D1E5FF] to-[#bbd9ff] rounded-[2.5rem] p-8 group border border-blue-200/50 hover:shadow-xl transition-all duration-500 relative overflow-hidden">
            <div className="z-10">
              <h2 className="text-3xl font-black text-slate-900 leading-[0.9] mb-4">
                20% <br /> <span className="text-blue-900/70">Discounts</span>
              </h2>
              <Link
                href="/"
                className="inline-flex items-center gap-2 font-black text-xs uppercase tracking-widest text-blue-900 group-hover:gap-4 transition-all"
              >
                Claim Now <ArrowRightIcon size={16} />
              </Link>
            </div>
            <Image
              className="w-36 group-hover:scale-110 group-hover:-rotate-12 transition-all duration-700 drop-shadow-2xl z-0"
              src={assets.hero_product_img2}
              alt="Special Offer"
              priority
            />
          </div>
        </div>
      </div>

      <section className="mt-16 sm:mt-24" aria-label="Product Categories">
        <CategoriesSection />
      </section>
    </section>
  );
};

export default Hero;
