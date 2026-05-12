"use client";
import React from "react";
import Title from "./Title";
import ProductCard from "./ProductCard";
import { useSelector } from "react-redux";
import { SkeletonCard } from "./Skeleton";
import { TrendingUp } from "lucide-react";

const BestSelling = () => {
  const displayQuantity = 8;
  const products = useSelector((state) => state.product.list);
  const loading = useSelector((state) => state.product.loading);

  const bestSellingProducts = [...products]
    .sort((a, b) => b.rating.length - a.rating.length)
    .slice(0, displayQuantity);

  const isEmpty = !loading && products.length === 0;

  return (
    <section className="px-6 py-24 max-w-7xl mx-auto">
      <div className="relative mb-12">
        <Title
          title="Best Selling"
          buttonTitle="View all products"
          description="The most popular products our community is raving about right now."
          href="/shop"
          visibleButton={true}
        />

        {!loading && !isEmpty && (
          <div className="mt-4 inline-flex items-center gap-2 px-4 py-1.5 bg-slate-100/50 border border-slate-200/60 rounded-full text-[11px] font-black text-slate-600 uppercase tracking-widest">
            <TrendingUp size={12} className="text-blue-600" />
            Top Performance Units
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
        {loading
          ? Array.from({ length: displayQuantity }).map((_, i) => (
              <div key={i} className="animate-in fade-in duration-500">
                <SkeletonCard />
              </div>
            ))
          : bestSellingProducts.map((product) => (
              <div
                key={product.id}
                className="animate-in slide-in-from-bottom-4 duration-700 fill-mode-both"
              >
                <ProductCard product={product} />
              </div>
            ))}
      </div>

      {isEmpty && (
        <div className="text-center py-20 bg-slate-50 rounded-[2rem] border border-dashed border-slate-200">
          <p className="text-slate-400 font-medium">
            No top-selling products available at the moment.
          </p>
        </div>
      )}
    </section>
  );
};

export default BestSelling;
