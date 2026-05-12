"use client";

import { handleClientError } from "@/lib/handleClientError";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { X, Filter, RotateCcw, ChevronDown, Check } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { getCategories } from "@/lib/api/category.api";

export default function FilterDrawer({ onApply, hideCategory = false }) {
  const [open, setOpen] = useState(false);
  const [category, setCategory] = useState("");
  const [dateSort, setDateSort] = useState("newest");
  const [sort, setSort] = useState("price_asc");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [categories, setCategories] = useState([]);

  const activeFiltersCount =
    [category, minPrice, maxPrice].filter(Boolean).length +
    (sort !== "price_asc" || dateSort !== "newest" ? 1 : 0);

  const apply = () => {
    onApply({ category, sort, dateSort, minPrice, maxPrice });
    setOpen(false);
  };

  const reset = () => {
    setCategory("");
    setDateSort("newest");
    setSort("price_asc");
    setMinPrice("");
    setMaxPrice("");
    onApply({
      category: "",
      sort: "price_asc",
      dateSort: "newest",
      minPrice: "",
      maxPrice: "",
    });
    setOpen(false);
  };

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const data = await getCategories();
        setCategories(data.categories);
      } catch (error) {
        toast.error(handleClientError(error));
      }
    };
    fetchCategories();
  }, []);

  useEffect(() => {
    if (open) document.body.style.overflow = "hidden";
    else document.body.style.overflow = "unset";
  }, [open]);

  return (
    <>
      <button
        aria-label="filter"
        onClick={() => setOpen(true)}
        className="relative flex items-center gap-2 px-6 py-2.5 bg-white border border-gray-200 text-gray-800 rounded-2xl hover:border-blue-500 hover:text-blue-600 transition-all active:scale-95 shadow-sm font-semibold"
      >
        <Filter size={18} />
        <span>Filters</span>
        {activeFiltersCount > 0 && (
          <span className="absolute -top-2 -right-2 w-5 h-5 bg-blue-600 text-white text-[10px] flex items-center justify-center rounded-full border-2 border-white">
            {activeFiltersCount}
          </span>
        )}
      </button>

      <AnimatePresence>
        {open && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
              className="fixed inset-0 bg-black/30 backdrop-blur-[2px] z-[60]"
            />

            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="fixed top-0 right-0 h-full w-full max-w-[380px] bg-white z-[70] shadow-2xl flex flex-col"
            >
              <div className="flex justify-between items-center px-6 py-5 border-b border-gray-100">
                <div>
                  <h2 className="text-xl font-bold text-gray-900">Filters</h2>
                  <p className="text-xs text-gray-400 font-medium">
                    Refine your product search
                  </p>
                </div>
                <button
                  aria-label="close filter"
                  onClick={() => setOpen(false)}
                  className="p-2 bg-gray-50 hover:bg-red-50 hover:text-red-500 rounded-xl transition-colors"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-6 space-y-8 custom-scrollbar">
                {!hideCategory && (
                  <div className="space-y-4">
                    <label className="text-sm font-bold text-gray-900 flex items-center gap-2">
                      Category
                    </label>
                    <div className="relative">
                      <select
                        className="w-full appearance-none bg-gray-50 border border-gray-100 p-4 rounded-2xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition cursor-pointer text-gray-700 font-medium"
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                      >
                        <option value="">All Categories</option>
                        {categories.map((cat) => (
                          <option key={cat.id} value={cat.id}>
                            {cat.name}
                          </option>
                        ))}
                      </select>
                      <ChevronDown
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
                        size={18}
                      />
                    </div>
                  </div>
                )}

                <div className="space-y-4">
                  <label className="text-sm font-bold text-gray-900">
                    Price Range
                  </label>
                  <div className="flex items-center gap-3">
                    <div className="relative flex-1 group">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-sm group-focus-within:text-blue-500 transition-colors">
                        $
                      </span>
                      <input
                        type="number"
                        placeholder="Min"
                        className="w-full bg-gray-50 border border-gray-100 p-4 pl-8 rounded-2xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition font-medium"
                        value={minPrice}
                        onChange={(e) => setMinPrice(e.target.value)}
                      />
                    </div>
                    <div className="w-2 h-[2px] bg-gray-200" />
                    <div className="relative flex-1 group">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-sm group-focus-within:text-blue-500 transition-colors">
                        $
                      </span>
                      <input
                        type="number"
                        placeholder="Max"
                        className="w-full bg-gray-50 border border-gray-100 p-4 pl-8 rounded-2xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition font-medium"
                        value={maxPrice}
                        onChange={(e) => setMaxPrice(e.target.value)}
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <label className="text-sm font-bold text-gray-900">
                    Sort Results
                  </label>
                  <div className="space-y-6">
                    <div className="flex flex-wrap gap-2">
                      {[
                        { label: "Newest", value: "newest" },
                        { label: "Oldest", value: "oldest" },
                      ].map((opt) => (
                        <button
                          aria-label="data sort"
                          key={opt.value}
                          onClick={() => setDateSort(opt.value)}
                          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                            dateSort === opt.value
                              ? "bg-blue-600 text-white shadow-md shadow-blue-200"
                              : "bg-gray-50 text-gray-500 hover:bg-gray-100"
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>

                    <div className="grid grid-cols-1 gap-2">
                      {[
                        { label: "Price: Low to High", value: "price_asc" },
                        { label: "Price: High to Low", value: "price_desc" },
                        { label: "Top Customer Rated", value: "rating" },
                      ].map((opt) => (
                        <button
                          aria-label="Price & Rating Sort"
                          key={opt.value}
                          onClick={() => setSort(opt.value)}
                          className={`flex items-center justify-between p-4 rounded-2xl border transition-all ${
                            sort === opt.value
                              ? "border-blue-600 bg-blue-50 text-blue-700"
                              : "border-gray-100 bg-gray-50 text-gray-600 hover:border-gray-200"
                          }`}
                        >
                          <span className="text-sm font-semibold">
                            {opt.label}
                          </span>
                          {sort === opt.value && (
                            <Check size={16} className="text-blue-600" />
                          )}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-6 border-t border-gray-100 bg-white grid grid-cols-2 gap-4">
                <button
                  aria-label="reset filters"
                  onClick={reset}
                  className="flex items-center justify-center gap-2 px-4 py-4 border border-gray-200 rounded-2xl hover:bg-gray-50 transition text-gray-600 font-bold text-sm"
                >
                  <RotateCcw size={16} />
                  Reset
                </button>
                <button
                  aria-label="apply filter"
                  onClick={apply}
                  className="bg-blue-600 text-white py-4 rounded-2xl hover:bg-blue-700 transition shadow-xl shadow-blue-100 font-bold text-sm active:scale-95"
                >
                  Apply Filters
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
