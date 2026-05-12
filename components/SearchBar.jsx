"use client";
import { Search, SearchX, ArrowLeft, ChevronRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";

const SearchBar = ({
  search,
  setSearch,
  results,
  isMobile,
  onClose,
  onSubmit,
  showResults,
  setShowResults,
}) => {
  return (
    <div className={isMobile ? "flex flex-col h-full bg-white" : "relative"}>
      <form
        onSubmit={onSubmit}
        className={`relative group ${isMobile ? "p-4 border-b flex items-center gap-3" : ""}`}
      >
        {isMobile && (
          <button
            aria-label="back from search"
            type="button"
            onClick={onClose}
            className="p-2 hover:bg-slate-100 rounded-full transition-colors"
          >
            <ArrowLeft size={24} />
          </button>
        )}

        <div
          className={`flex items-center bg-slate-100 rounded-2xl border-2 border-transparent focus-within:border-indigo-500 focus-within:bg-white transition-all w-full ${!isMobile ? "px-4 py-2.5 w-48 lg:w-64" : "px-4 py-3"}`}
        >
          <Search
            size={18}
            className="text-slate-500 group-focus-within:text-indigo-600"
          />
          <input
            autoFocus={isMobile}
            className="ml-2 w-full bg-transparent outline-none text-sm placeholder-slate-500 font-medium"
            type="text"
            placeholder="Search products..."
            value={search}
            onFocus={() => !isMobile && setShowResults(true)}
            onChange={(e) => {
              setSearch(e.target.value);
              if (!isMobile) setShowResults(true);
            }}
          />
        </div>
      </form>

      <AnimatePresence>
        {(isMobile || showResults) && search.trim() && (
          <motion.div
            initial={isMobile ? { opacity: 0, x: 20 } : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, x: 0, y: 0 }}
            exit={isMobile ? { opacity: 0, x: 20 } : { opacity: 0, y: 10 }}
            className={
              isMobile
                ? "flex-1 overflow-y-auto"
                : "absolute top-full right-0 mt-2 w-80 bg-white border border-slate-200 shadow-2xl rounded-2xl overflow-hidden z-[60]"
            }
          >
            {results.length > 0 ? (
              <div className="py-2">
                {!isMobile && (
                  <div className="px-4 py-2 text-[10px] font-black text-slate-400 uppercase tracking-widest bg-slate-50/50">
                    Suggested Products
                  </div>
                )}
                {results.map((product) => (
                  <Link
                    aria-label={`open ${product.name} details page`}
                    key={product.id}
                    href={`/product/${product.id}`}
                    onClick={onClose}
                    className="flex items-center gap-3 px-4 py-3 hover:bg-indigo-50 transition-all border-b border-slate-50 last:border-0 group/item"
                  >
                    <div className="w-12 h-12 rounded-lg overflow-hidden border border-slate-100 flex-shrink-0">
                      <img
                        src={product.images[0]}
                        className="w-full h-full object-cover group-hover/item:scale-110 transition-transform"
                        alt=""
                      />
                    </div>
                    <div className="flex-1">
                      <h4 className="text-sm font-bold text-slate-800 line-clamp-1">
                        {product.name}
                      </h4>
                      <p className="text-xs text-indigo-600 font-black">
                        ${product.price}
                      </p>
                    </div>
                    {isMobile && (
                      <ChevronRight size={16} className="text-slate-300" />
                    )}
                  </Link>
                ))}
                <button
                  aria-label={`View All ${search} search results`}
                  onClick={onSubmit}
                  className="w-full py-4 text-center text-sm font-black text-indigo-700 bg-indigo-50 hover:bg-indigo-100 transition-colors border-t border-indigo-100/50"
                >
                  View All "{search}" search results
                </button>
              </div>
            ) : (
              <div className="p-16 text-center flex flex-col items-center justify-center">
                <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mb-4">
                  <SearchX size={40} className="text-slate-200" />
                </div>
                <p className="text-sm text-slate-500 font-bold px-6">
                  We couldn't find any matches for your search.
                </p>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default SearchBar;
