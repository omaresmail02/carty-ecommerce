"use client";
import { assets } from "@/assets/assets";
import { getCategories } from "@/lib/api/category.api";
import { addProduct } from "@/lib/api/store/products.api";
import { handleClientError } from "@/lib/handleClientError";
import { useAuth } from "@clerk/nextjs";
import { Loader2, UploadCloud } from "lucide-react";
import Image from "next/image";
import { useEffect, useState } from "react";
import { toast } from "react-hot-toast";

export default function StoreAddProduct() {
  const { getToken } = useAuth();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [images, setImages] = useState([null, null, null, null]);
  const [productInfo, setProductInfo] = useState({
    name: "",
    description: "",
    mrp: "",
    price: "",
    categoryId: "",
    stock: "",
  });

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const data = await getCategories();
        setCategories(data.categories || []);
      } catch (error) {
        toast.error(handleClientError(error));
      }
    };
    fetchCategories();
  }, []);

  const onChangeHandler = (e) => {
    const { name, value } = e.target;
    setProductInfo((prev) => ({ ...prev, [name]: value }));
  };

  const handleImageChange = (index, file) => {
    if (file && file.size > 2 * 1024 * 1024) {
      return toast.error("Image size should be less than 2MB");
    }
    const newImages = [...images];
    newImages[index] = file;
    setImages(newImages);
  };

  const onSubmitHandler = async (e) => {
    e.preventDefault();

    if (images.every((img) => img === null)) {
      return toast.error("Please upload at least one image");
    }

    try {
      setLoading(true);
      const formData = new FormData();
      formData.append("name", productInfo.name);
      formData.append("description", productInfo.description);
      formData.append("categoryId", productInfo.categoryId);
      formData.append("price", productInfo.price);
      formData.append("mrp", productInfo.mrp);
      formData.append("stock", productInfo.stock);

      images.forEach((img) => {
        if (img) formData.append("images", img);
      });

      const token = await getToken();
      const data = await addProduct(token, formData);

      toast.success(data.message || "Product published!");

      setProductInfo({
        name: "",
        description: "",
        mrp: "",
        price: "",
        categoryId: "",
        stock: "",
      });
      setImages([null, null, null, null]);
    } catch (error) {
      toast.error(handleClientError(error));
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      onSubmit={onSubmitHandler}
      className="max-w-4xl text-slate-700 mb-28 px-4 sm:px-0"
    >
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900 tracking-tight">
          Add New <span className="text-blue-600">Product</span>
        </h1>
        <p className="text-slate-600 mt-1">
          Fill in the details to list a new item in your store.
        </p>
      </header>

      <div className="space-y-8">
        <section aria-labelledby="image-upload-title">
          <p
            id="image-upload-title"
            className="mb-4 font-bold text-slate-800 uppercase text-[10px] tracking-widest"
          >
            Product Images
          </p>
          <div className="flex gap-4 flex-wrap">
            {images.map((img, index) => (
              <label
                key={index}
                className="group relative cursor-pointer outline-none focus-within:ring-2 focus-within:ring-blue-500 rounded-2xl"
              >
                <div
                  className={`w-24 h-24 border-2 border-dashed ${img ? "border-blue-200" : "border-slate-200"} group-hover:border-blue-400 rounded-2xl overflow-hidden transition-all flex items-center justify-center bg-slate-50 shadow-sm`}
                >
                  <Image
                    width={100}
                    height={100}
                    className="object-cover w-full h-full"
                    src={img ? URL.createObjectURL(img) : assets.upload_area}
                    alt={
                      img
                        ? `Product preview ${index + 1}`
                        : "Click to upload product image"
                    }
                  />
                  {!img && (
                    <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 bg-white/60 transition-opacity">
                      <UploadCloud className="text-blue-600" size={20} />
                    </div>
                  )}
                </div>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleImageChange(index, e.target.files[0])}
                  className="sr-only"
                />
              </label>
            ))}
          </div>
          <p className="text-xs text-slate-500 mt-3 flex items-center gap-1.5">
            <span className="w-1 h-1 bg-slate-400 rounded-full"></span>
            Max 4 images. Supports JPG, PNG (Max 2MB each).
          </p>
        </section>

        <div className="grid gap-6 max-w-2xl bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm">
          <label className="flex flex-col gap-2">
            <span className="font-bold text-slate-800 uppercase text-[10px] tracking-widest ml-1">
              Product Name
            </span>
            <input
              type="text"
              name="name"
              onChange={onChangeHandler}
              value={productInfo.name}
              placeholder="e.g. Wireless Headphones"
              className="p-3.5 bg-slate-50 border border-slate-100 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-50 outline-none transition text-sm text-slate-900 placeholder:text-slate-400"
              required
            />
          </label>

          <label className="flex flex-col gap-2">
            <span className="font-bold text-slate-800 uppercase text-[10px] tracking-widest ml-1">
              Description
            </span>
            <textarea
              name="description"
              onChange={onChangeHandler}
              value={productInfo.description}
              placeholder="Describe the key features and benefits..."
              rows={4}
              className="p-3.5 bg-slate-50 border border-slate-100 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-50 outline-none transition text-sm text-slate-900 placeholder:text-slate-400 resize-none"
              required
            />
          </label>

          <div className="grid grid-cols-2 gap-4">
            <label className="flex flex-col gap-2">
              <span className="font-bold text-slate-800 uppercase text-[10px] tracking-widest ml-1">
                List Price ($)
              </span>
              <input
                type="number"
                name="mrp"
                onChange={onChangeHandler}
                value={productInfo.mrp}
                placeholder="0.00"
                step="0.01"
                className="p-3.5 bg-slate-50 border border-slate-100 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-50 outline-none transition text-sm text-slate-900"
                required
              />
            </label>
            <label className="flex flex-col gap-2">
              <span className="font-bold text-slate-800 uppercase text-[10px] tracking-widest ml-1">
                Sale Price ($)
              </span>
              <input
                type="number"
                name="price"
                onChange={onChangeHandler}
                value={productInfo.price}
                placeholder="0.00"
                step="0.01"
                className="p-3.5 bg-slate-50 border border-slate-100 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-50 outline-none transition text-sm text-slate-900"
                required
              />
            </label>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <label className="flex flex-col gap-2">
              <span className="font-bold text-slate-800 uppercase text-[10px] tracking-widest ml-1">
                Inventory Stock
              </span>
              <input
                type="number"
                name="stock"
                onChange={onChangeHandler}
                value={productInfo.stock}
                placeholder="Quantity"
                className="p-3.5 bg-slate-50 border border-slate-100 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-50 outline-none transition text-sm text-slate-900"
                required
              />
            </label>

            <label className="flex flex-col gap-2">
              <span className="font-bold text-slate-800 uppercase text-[10px] tracking-widest ml-1">
                Category
              </span>
              <select
                onChange={(e) =>
                  setProductInfo({ ...productInfo, categoryId: e.target.value })
                }
                value={productInfo.categoryId}
                className="p-3.5 bg-slate-50 border border-slate-100 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-50 outline-none transition text-sm text-slate-900 appearance-none"
                required
              >
                <option value="" disabled>
                  Choose a category
                </option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>

        <button
          aria-label="Publish Product"
          type="submit"
          disabled={loading}
          className="w-full max-w-xs flex items-center justify-center gap-2 bg-slate-900 text-white py-4 rounded-2xl font-bold hover:bg-blue-600 focus:ring-4 focus:ring-blue-100 transition-all disabled:bg-slate-400 active:scale-[0.98] shadow-xl shadow-slate-200"
        >
          {loading ? (
            <>
              <Loader2 className="animate-spin" size={20} />
              <span>Processing...</span>
            </>
          ) : (
            "Publish Product"
          )}
        </button>
      </div>
    </form>
  );
}
