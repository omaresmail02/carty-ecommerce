"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useSelector } from "react-redux";
import { MoveLeftIcon, LayoutGrid, SearchX } from "lucide-react";

import ProductCard from "@/components/ProductCard";
import { SkeletonCard } from "@/components/Skeleton";
import FilterDrawer from "@/components/filterDrawer";
import Pagination from "@/components/Pagination";

function ShopContent() {
  const [mounted, setMounted] = useState(false);

  const searchParams = useSearchParams();
  const router = useRouter();

  const search = searchParams.get("search");
  const currentPage = Number(searchParams.get("page")) || 1;
  const itemsPerPage = 8;

  const products = useSelector((state) => state.product.list);
  const loading = useSelector((state) => state.product.loading);

  const [filters, setFilters] = useState({
    category: "",
    dateSort: "newest",
    sort: "price_asc",
    minPrice: "",
    maxPrice: "",
  });

  const handleClearFilters = () => {
    setFilters({
      category: "",
      dateSort: "newest",
      sort: "price_asc",
      minPrice: "",
      maxPrice: "",
    });
    router.push("/shop");
  };

  const filteredProducts = products
    .filter((product) => {
      const matchSearch = search
        ? product.name.toLowerCase().includes(search.toLowerCase())
        : true;
      const matchCategory = filters.category
        ? product.categoryId === filters.category
        : true;
      const matchMinPrice = filters.minPrice
        ? product.price >= Number(filters.minPrice)
        : true;
      const matchMaxPrice = filters.maxPrice
        ? product.price <= Number(filters.maxPrice)
        : true;

      return matchSearch && matchCategory && matchMinPrice && matchMaxPrice;
    })
    .sort((a, b) => {
      switch (filters.sort) {
        case "price_asc":
          return a.price - b.price;
        case "price_desc":
          return b.price - a.price;
        case "oldest":
          return (
            new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
          );
        default:
          return (
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          );
      }
    });

  const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedProducts = filteredProducts.slice(
    startIndex,
    startIndex + itemsPerPage,
  );

  const handleApplyFilters = (newFilters) => {
    setFilters(newFilters);
    const params = new URLSearchParams(searchParams.toString());
    params.set("page", "1");
    router.push(`?${params.toString()}`);
  };

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <main className="max-w-7xl mx-auto px-6 py-12">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12 bg-slate-100 p-8 rounded-[2.5rem] border border-slate-200">
        <div className="flex items-center gap-4">
          <div className="size-14 rounded-2xl bg-indigo-700 flex items-center justify-center text-white shadow-xl shadow-indigo-100">
            <LayoutGrid size={28} aria-hidden="true" />
          </div>
          <div>
            <h1
              onClick={() => router.push("/shop")}
              className="text-2xl md:text-3xl font-black text-slate-900 flex items-center gap-2 cursor-pointer group tracking-tight"
            >
              {search && (
                <MoveLeftIcon
                  size={24}
                  className="group-hover:-translate-x-1 transition-transform"
                />
              )}
              {search ? `Results for "${search}"` : "All Products"}
            </h1>
            <p className="text-slate-700 text-sm font-bold mt-1">
              {filteredProducts.length} Premium items available
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <FilterDrawer onApply={handleApplyFilters} />
        </div>
      </header>

      <section aria-label="Products Grid">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 mb-16">
          {!mounted ? (
            Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="animate-pulse">
                <SkeletonCard />
              </div>
            ))
          ) : paginatedProducts.length > 0 ? (
            paginatedProducts.map((product) => (
              <div
                key={product.id}
                className="animate-in fade-in slide-in-from-bottom-4 duration-500"
              >
                <ProductCard product={product} />
              </div>
            ))
          ) : (
            <div className="col-span-full flex flex-col items-center justify-center py-32 text-center">
              <div className="size-24 bg-slate-100 rounded-full flex items-center justify-center mb-6 text-slate-400">
                <SearchX size={48} aria-hidden="true" />
              </div>
              <h2 className="text-2xl font-black text-slate-900">
                No products found
              </h2>
              <p className="text-slate-600 max-w-sm mt-3 font-medium">
                We couldn't find any products matching your current filters. Try
                adjusting them.
              </p>
              <button
                onClick={handleClearFilters}
                className="mt-8 px-6 py-2 bg-indigo-50 text-indigo-700 rounded-full font-bold hover:bg-indigo-100 transition-colors"
              >
                Clear all filters
              </button>
            </div>
          )}
        </div>

        {!loading && filteredProducts.length > itemsPerPage && (
          <Pagination totalPages={totalPages} currentPage={currentPage} />
        )}
      </section>
    </main>
  );
}

export default function Shop() {
  return (
    <div className="min-h-screen bg-white">
      <Suspense
        fallback={
          <div className="min-h-screen flex items-center justify-center bg-white">
            <div className="flex flex-col items-center gap-4">
              <div className="size-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
              <p className="text-slate-500 font-bold animate-pulse">
                Loading Store...
              </p>
            </div>
          </div>
        }
      >
        <ShopContent />
      </Suspense>
    </div>
  );
}
