"use client";
import ProductDescription from "@/components/ProductDescription";
import ProductDetails from "@/components/ProductDetails";
import { ProductPageSkeleton } from "@/components/Skeleton";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useSelector } from "react-redux";

export default function Product() {
  const { productId } = useParams();
  const [product, setProduct] = useState();
  const [isLoading, setIsLoading] = useState(true);
  const isEmpty = !isLoading && !product;

  const products = useSelector((state) => state.product.list);

  const fetchProduct = async () => {
    setIsLoading(true);
    const product = products.find((product) => product.id === productId);
    setProduct(product);
    setIsLoading(false);
  };

  useEffect(() => {
    if (products.length > 0) {
      fetchProduct();
    }
    scrollTo(0, 0);
  }, [productId, products]);

  return (
    <div className="mx-6">
      <div className="max-w-7xl mx-auto">
        {isLoading && <ProductPageSkeleton />}

        {isEmpty && (
          <div className="text-center text-gray-500 mt-10">
            Product not found
          </div>
        )}

        {!isLoading && product && (
          <>
            <ProductDetails product={product} />
            <ProductDescription product={product} />
          </>
        )}
      </div>
    </div>
  );
}
