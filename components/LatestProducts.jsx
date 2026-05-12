"use client";
import React from "react";
import Title from "./Title";
import ProductCard from "./ProductCard";
import { useSelector } from "react-redux";
import { SkeletonCard } from "./Skeleton";
import { Sparkles } from "lucide-react";

const LatestProducts = () => {
  const displayQuantity = 4;
  const products = useSelector((state) => state.product.list);
  const loading = useSelector((state) => state.product.loading);

  const latestProducts = [...products]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, displayQuantity);

  const isEmpty = !loading && products.length === 0;

  return (
    <section className="px-6 py-24 max-w-7xl mx-auto">
      <div className="relative mb-12">
        <Title
          title="Latest Arrivals"
          description="Discover our newest premium products, handpicked for your lifestyle."
          buttonTitle="View All Products"
          href="/shop"
        />

        {!loading && !isEmpty && (
          <div className="mt-4 inline-flex items-center gap-2 px-4 py-1.5 bg-slate-100/50 border border-slate-200/60 rounded-full text-[11px] font-black text-slate-600 uppercase tracking-widest">
            <Sparkles size={12} className="text-blue-600" />
            Showing {latestProducts.length} of {products.length} Units
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
        {loading
          ? Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="animate-in fade-in duration-500">
                <SkeletonCard />
              </div>
            ))
          : latestProducts.map((product) => (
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
            No products found in the latest collection.
          </p>
        </div>
      )}
    </section>
  );
};

export default LatestProducts;
