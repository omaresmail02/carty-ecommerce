"use client";
import ProductCard from "@/components/ProductCard";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { MailIcon, MapPinIcon } from "lucide-react";
import Loading from "@/components/Loading";
import Image from "next/image";
import toast from "react-hot-toast";
import { useAuth } from "@clerk/nextjs";
import { getStore } from "@/lib/api/store/store.api";
import { handleClientError } from "@/lib/handleClientError";

export default function StoreShop() {
  const { getToken } = useAuth();
  const { username } = useParams();
  const [products, setProducts] = useState([]);
  const [storeInfo, setStoreInfo] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchStoreData = async () => {
    try {
      setLoading(true);
      const token = await getToken();
      const data = await getStore(token, username);
      setStoreInfo(data.store);
      setProducts(data.store.Product);
    } catch (error) {
      toast.error(handleClientError(error));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStoreData();
  }, []);

  if (loading) return <Loading />;

  return (
    <div className="min-h-[70vh] mx-6 ">
      {storeInfo && (
        <header className="max-w-7xl mx-auto bg-white rounded-2xl p-6 md:p-10 mt-6 flex flex-col md:flex-row items-center gap-8 shadow-sm border border-slate-100">
          <div className="relative size-32 sm:size-38 flex-shrink-0">
            <Image
              src={storeInfo.logo}
              alt={`Logo of ${storeInfo.name}`}
              className="object-cover border border-slate-200 rounded-xl shadow-sm"
              fill
              sizes="(max-width: 768px) 128px, 150px"
            />
          </div>

          <div className="text-center md:text-left">
            <h1 className="text-3xl md:text-4xl font-black text-slate-900 tracking-tight">
              {storeInfo.name}
            </h1>

            <p className="text-base text-slate-700 mt-3 max-w-lg leading-relaxed">
              {storeInfo.description}
            </p>

            <div className="mt-6 space-y-3">
              <div className="flex items-center justify-center md:justify-start text-slate-700 group">
                <div className="bg-slate-100 p-2 rounded-lg mr-3 group-hover:bg-indigo-50 transition-colors">
                  <MapPinIcon
                    className="w-4 h-4 text-slate-600 group-hover:text-indigo-600"
                    aria-hidden="true"
                  />
                </div>
                <span className="text-sm font-medium">{storeInfo.address}</span>
              </div>

              <div className="flex items-center justify-center md:justify-start text-slate-700 group">
                <div className="bg-slate-100 p-2 rounded-lg mr-3 group-hover:bg-indigo-50 transition-colors">
                  <MailIcon
                    className="w-4 h-4 text-slate-600 group-hover:text-indigo-600"
                    aria-hidden="true"
                  />
                </div>
                <span className="text-sm font-medium">{storeInfo.email}</span>
              </div>
            </div>
          </div>
        </header>
      )}

      <main className="max-w-7xl mx-auto mb-40">
        <h2 className="text-2xl md:text-3xl mt-16 font-black text-slate-900 tracking-tight">
          Shop <span className="text-indigo-600">Products</span>
        </h2>

        <div className="mt-8 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
          {products.length > 0 ? (
            products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))
          ) : (
            <p className="text-slate-500 py-10 col-span-full text-center font-medium">
              No products found in this store.
            </p>
          )}
        </div>
      </main>
    </div>
  );
}
