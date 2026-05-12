"use client";

import { handleClientError } from "@/lib/handleClientError";
import Link from "next/link";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { CategoriesMarqueeSkeleton } from "./Skeleton";
import Title from "./Title";
import { getCategories } from "@/lib/api/category.api";

export default function CategoriesSection() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchCategories = async () => {
    try {
      setLoading(true);
      const data = await getCategories();
      setCategories(data.categories || []);
    } catch (error) {
      toast.error(handleClientError(error));
      setCategories([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-6 py-10">
        <CategoriesMarqueeSkeleton />
      </div>
    );
  }

  if (categories.length === 0) return null;

  return (
    <section className="w-full bg-white py-12">
      <div className="max-w-7xl mx-auto px-6">
        <div className="mb-10">
          <Title
            title="Explore Categories"
            description="Find exactly what you're looking for across our curated collections."
            visibleButton={false}
          />
        </div>

        <div className="relative group">
          <div className="absolute left-0 top-0 bottom-0 w-12 z-10 bg-gradient-to-r from-white to-transparent pointer-events-none md:hidden" />
          <div className="absolute right-0 top-0 bottom-0 w-12 z-10 bg-gradient-to-l from-white to-transparent pointer-events-none" />

          <div className="flex gap-3 overflow-x-auto pb-4 snap-x select-none no-scrollbar">
            {categories.map((category) => (
              <Link
                aria-label="Go to category's products page"
                key={category.id}
                href={`/categories/${category.id}/products`}
                className="snap-start flex-shrink-0 px-8 py-3.5 bg-slate-50 border border-slate-100 rounded-[1.5rem] text-slate-600 font-bold text-sm hover:bg-blue-600 hover:text-white hover:border-transparent hover:shadow-2xl hover:shadow-slate-200 active:scale-95 transition-all duration-300"
              >
                {category.name}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
