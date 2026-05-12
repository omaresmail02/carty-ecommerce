"use client";

import { useEffect, useState } from "react";
import { useParams, useSearchParams } from "next/navigation";
import ProductCard from "@/components/ProductCard";
import { handleClientError } from "@/lib/handleClientError";
import { SkeletonCard } from "@/components/Skeleton";
import FilterDrawer from "@/components/filterDrawer";
import { Tag, SearchX, ArrowLeft } from "lucide-react";
import Link from "next/link";
import { getCategoryProducts } from "@/lib/api/products.api";

export default function CategoryProducts() {
  const { categoryId } = useParams();
  const searchParams = useSearchParams();
  const search = searchParams.get("search");

  const [products, setProducts] = useState([]);
  const [categoryName, setCategoryName] = useState("");
  const [loading, setLoading] = useState(true);

  const [filters, setFilters] = useState({
    category: "",
    dateSort: "newest",
    sort: "price_asc",
    minPrice: "",
    maxPrice: "",
  });

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const data = await getCategoryProducts(categoryId);
      setProducts(data.products || []);
      if (data.products.length > 0) {
        setCategoryName(data.products[0].category.name);
      }
    } catch (error) {
      console.error(handleClientError(error));
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (categoryId) fetchProducts();
  }, [categoryId]);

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
        case "newest":
        default:
          return (
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          );
      }
    });

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12 bg-slate-50 p-8 rounded-[2.5rem] border border-slate-100">
          <div className="flex items-center gap-4">
            <div className="size-12 rounded-2xl bg-slate-900 flex items-center justify-center text-white shadow-lg shadow-slate-200">
              <Tag size={24} />
            </div>
            <div>
              <h1 className="text-2xl font-black text-slate-900 tracking-tight uppercase">
                {categoryName || "Category"}
              </h1>
              <p className="text-slate-500 text-sm font-medium">
                {loading
                  ? "Loading collection..."
                  : `${filteredProducts.length} Premium products available`}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <FilterDrawer onApply={(f) => setFilters(f)} hideCategory={true} />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 mb-32">
          {loading ? (
            Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="animate-pulse">
                <SkeletonCard />
              </div>
            ))
          ) : filteredProducts.length > 0 ? (
            filteredProducts.map((product) => (
              <div
                key={product.id}
                className="animate-in fade-in slide-in-from-bottom-4 duration-500"
              >
                <ProductCard product={product} />
              </div>
            ))
          ) : (
            <div className="col-span-full flex flex-col items-center justify-center py-32 text-center">
              <div className="size-20 bg-slate-50 rounded-full flex items-center justify-center mb-6 text-slate-300">
                <SearchX size={40} />
              </div>
              <h3 className="text-xl font-bold text-slate-900">
                No products found
              </h3>
              <p className="text-slate-500 max-w-xs mt-2">
                We couldn't find any products in this category matching your
                search or filters.
              </p>
              <Link
                aria-label="Back to All Products"
                href="/shop"
                className="mt-8 flex items-center gap-2 text-sm font-bold text-blue-600 hover:gap-3 transition-all"
              >
                <ArrowLeft size={16} /> Back to All Products
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
