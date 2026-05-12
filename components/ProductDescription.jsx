"use client";
import { ArrowRight, StarIcon, MessageSquare, Info } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

const ProductDescription = ({ product }) => {
  const [selectedTab, setSelectedTab] = useState("Description");

  return (
    <div className="my-20 max-w-4xl mx-auto">
      <div className="flex border-b border-slate-100 mb-10 gap-8">
        {["Description", "Reviews"].map((tab) => (
          <button
            aria-label={`${tab} tab`}
            key={tab}
            onClick={() => setSelectedTab(tab)}
            className={`pb-4 text-base font-medium transition-all relative ${
              selectedTab === tab
                ? "text-blue-600"
                : "text-slate-400 hover:text-slate-600"
            }`}
          >
            <div className="flex items-center gap-2">
              {tab === "Description" ? (
                <Info size={18} />
              ) : (
                <MessageSquare size={18} />
              )}
              {tab}
              {tab === "Reviews" && (
                <span className="text-xs bg-slate-100 px-2 py-0.5 rounded-full text-slate-500">
                  {product.rating.length}
                </span>
              )}
            </div>
            {selectedTab === tab && (
              <div className="absolute bottom-0 left-0 w-full h-[2px] bg-blue-600 transition-all" />
            )}
          </button>
        ))}
      </div>

      <div className="min-h-[200px]">
        {selectedTab === "Description" && (
          <div className="animate-in fade-in duration-500">
            <h3 className="text-lg font-bold text-slate-800 mb-4">
              Product Details
            </h3>
            <p className="text-slate-600 leading-relaxed text-base max-w-3xl">
              {product.description}
            </p>
          </div>
        )}

        {selectedTab === "Reviews" && (
          <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-500">
            {product.rating.length > 0 ? (
              product.rating.map((item, index) => (
                <div
                  key={index}
                  className="flex gap-4 p-4 rounded-2xl hover:bg-slate-50 transition-colors"
                >
                  <Image
                    src={item.user.image.trim()}
                    alt={item.user.name}
                    className="size-12 rounded-full object-cover border border-slate-100 shadow-sm"
                    width={48}
                    height={48}
                  />
                  <div className="flex-1">
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="font-bold text-slate-900">
                          {item.user.name}
                        </h4>
                        <div className="flex gap-0.5 mt-1">
                          {[...Array(5)].map((_, i) => (
                            <StarIcon
                              key={i}
                              size={14}
                              stroke="none"
                              fill={
                                item.rating >= i + 1 ? "#F59E0B" : "#E2E8F0"
                              }
                            />
                          ))}
                        </div>
                      </div>
                      <span className="text-xs text-slate-400 font-medium bg-white px-2 py-1 rounded-md border border-slate-100">
                        {new Date(item.createdAt).toLocaleDateString(
                          undefined,
                          { year: "numeric", month: "short", day: "numeric" },
                        )}
                      </span>
                    </div>
                    <p className="text-slate-600 mt-3 leading-relaxed italic">
                      "{item.review}"
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-slate-400 italic text-center py-10">
                No reviews yet for this product.
              </p>
            )}
          </div>
        )}
      </div>

      <div className="mt-16 p-6 rounded-3xl bg-slate-50 border border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-4 text-center sm:text-left">
          <div className="relative">
            <Image
              src={product.store.logo}
              alt={product.store.name}
              className="size-14 rounded-2xl object-cover ring-4 ring-white shadow-md"
              width={56}
              height={56}
            />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              Verified Seller
            </p>
            <h4 className="text-lg font-bold text-slate-800">
              {product.store.name}
            </h4>
          </div>
        </div>
        <Link
          aria-label={`Go to ${product.store.username} store products page`}
          href={`/shop/${product.store.username}`}
          className="flex items-center gap-2 px-6 py-3 bg-white text-blue-600 font-bold rounded-xl shadow-sm hover:shadow-md hover:bg-blue-50 transition-all group"
        >
          Visit Store
          <ArrowRight
            size={18}
            className="group-hover:translate-x-1 transition-transform"
          />
        </Link>
      </div>
    </div>
  );
};

export default ProductDescription;
