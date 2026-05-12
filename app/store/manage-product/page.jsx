"use client";
import { useEffect, useState } from "react";
import { toast } from "react-hot-toast";
import Image from "next/image";
import Loading from "@/components/Loading";
import { useAuth, useUser } from "@clerk/nextjs";
import {
  Package,
  Pencil,
  Trash2,
  ImageIcon,
  Layers,
  Tag,
  Hash,
  AlignLeft,
  UploadCloud,
} from "lucide-react";
import Modal from "@/components/Modal";
import { handleClientError } from "@/lib/handleClientError";
import { getCategories } from "@/lib/api/category.api";
import {
  deleteStoreProduct,
  getStoreProducts,
  updateStoreProduct,
} from "@/lib/api/store/products.api";

export default function StoreManageProducts() {
  const currency = process.env.NEXT_PUBLIC_CURRENCY_SYMBOL || "$";
  const { getToken } = useAuth();
  const { user } = useUser();

  const [loading, setLoading] = useState(true);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);

  const [selectedProduct, setSelectedProduct] = useState(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);

  const [editImages, setEditImages] = useState([null, null, null, null]);

  const fetchData = async () => {
    try {
      const token = await getToken();
      const [productsData, categoriesData] = await Promise.all([
        getStoreProducts(token),
        getCategories(),
      ]);

      setProducts(
        productsData.products.sort(
          (a, b) => new Date(b.createdAt) - new Date(a.createdAt),
        ),
      );
      setCategories(categoriesData.categories);
    } catch (error) {
      toast.error(handleClientError(error));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) fetchData();
  }, [user]);

  const handleImageChange = (index, file) => {
    if (file && file.size > 3 * 1024 * 1024) {
      return toast.error("Image size must be less than 3MB");
    }
    const newImgs = [...editImages];
    newImgs[index] = file;
    setEditImages(newImgs);
  };

  const handleDelete = async () => {
    try {
      setIsUpdating(true);
      const token = await getToken();
      await deleteStoreProduct(token, selectedProduct);
      setProducts((prev) => prev.filter((p) => p.id !== selectedProduct.id));
      toast.success("Product deleted successfully");
      setIsDeleteModalOpen(false);
    } catch (error) {
      toast.error("Failed to delete product");
    } finally {
      setIsUpdating(false);
    }
  };

  const handleEdit = async (e) => {
    e.preventDefault();
    setIsUpdating(true);

    try {
      const token = await getToken();
      const formData = new FormData(e.target);

      selectedProduct.images.forEach((imgUrl, idx) => {
        if (!editImages[idx]) {
          formData.append("existingImages", imgUrl);
        }
      });

      editImages.forEach((imgFile) => {
        if (imgFile) {
          formData.append("images", imgFile);
        }
      });

      await updateStoreProduct(token, selectedProduct, formData);

      toast.success("Product updated successfully");
      setIsEditModalOpen(false);
      setEditImages([null, null, null, null]);
      fetchData();
    } catch (error) {
      toast.error("Update failed. Please check your data.");
    } finally {
      setIsUpdating(false);
    }
  };

  if (loading) return <Loading />;

  return (
    <div className="pb-20 px-4 md:px-0">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-black text-slate-800 uppercase tracking-tight">
            Inventory <span className="text-blue-600">Control</span>
          </h1>
          <p className="text-sm text-slate-500 mt-1 font-medium italic">
            Edit details, manage stock levels, or remove items.
          </p>
        </div>
        <div className="bg-blue-50 px-5 py-2.5 rounded-2xl border border-blue-100 text-xs font-black text-blue-600 shadow-sm">
          {products.length} TOTAL PRODUCTS
        </div>
      </div>

      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        title="Remove Product?"
      >
        <p className="text-slate-500 font-medium mb-8 leading-relaxed">
          Are you sure you want to delete{" "}
          <b className="text-slate-900">{selectedProduct?.name}</b>? This action
          is permanent and cannot be undone.
        </p>
        <div className="flex gap-3">
          <button
            aria-label="cancel delete product"
            onClick={() => setIsDeleteModalOpen(false)}
            className="flex-1 px-6 py-4 rounded-2xl font-bold bg-slate-100 text-slate-500 hover:bg-slate-200 transition-all"
          >
            Cancel
          </button>
          <button
            aria-label="confirm delete product"
            onClick={handleDelete}
            disabled={isUpdating}
            className="flex-1 px-6 py-4 rounded-2xl font-bold bg-red-500 text-white shadow-lg shadow-red-100 hover:bg-red-600 transition-all disabled:opacity-50"
          >
            {isUpdating ? "Deleting..." : "Yes, Delete"}
          </button>
        </div>
      </Modal>

      <Modal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        title="Edit Product Details"
      >
        <form
          onSubmit={handleEdit}
          className="space-y-6 max-h-[75vh] overflow-y-auto px-1 custom-scrollbar"
        >
          <div className="space-y-3">
            <label className="text-[10px] font-black  text-slate-600 uppercase tracking-widest flex items-center gap-2">
              <ImageIcon size={14} /> Update Images (Click to change)
            </label>
            <div className="flex gap-3 overflow-x-auto pb-2">
              {[0, 1, 2, 3].map((idx) => (
                <label
                  key={idx}
                  className="relative w-24 h-24 rounded-2xl border-2 border-dashed border-slate-200 overflow-hidden shrink-0 shadow-sm cursor-pointer hover:border-blue-400 transition-all group"
                >
                  <Image
                    src={
                      editImages[idx]
                        ? URL.createObjectURL(editImages[idx])
                        : selectedProduct?.images[idx] || "/upload_area.png"
                    }
                    fill
                    className="object-cover"
                    alt="product preview"
                  />
                  <div className="absolute inset-0 bg-blue-600/10 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                    <UploadCloud className="text-blue-600" size={20} />
                  </div>
                  <input
                    type="file"
                    hidden
                    accept="image/*"
                    onChange={(e) => handleImageChange(idx, e.target.files[0])}
                  />
                </label>
              ))}
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-black  text-slate-600 uppercase tracking-widest flex items-center gap-2">
              <Tag size={14} /> Product Title
            </label>
            <input
              name="name"
              defaultValue={selectedProduct?.name}
              required
              className="w-full px-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none font-bold text-slate-800"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-[10px] font-black  text-slate-600 uppercase tracking-widest flex items-center gap-2">
                <Layers size={14} /> Category
              </label>
              <select
                name="categoryId"
                defaultValue={selectedProduct?.categoryId}
                className="w-full px-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none font-bold text-slate-700"
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-black  text-slate-600 uppercase tracking-widest flex items-center gap-2">
                <Hash size={14} /> In Stock
              </label>
              <input
                name="stock"
                type="number"
                defaultValue={selectedProduct?.stock}
                required
                className="w-full px-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none font-bold text-slate-700"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-[10px] font-black  text-slate-600 uppercase tracking-widest">
                Price ({currency})
              </label>
              <input
                name="price"
                type="number"
                step="0.01"
                defaultValue={selectedProduct?.price}
                required
                className="w-full px-4 py-4 bg-blue-50/50 border border-blue-100 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none font-black text-blue-600"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-black  text-slate-600 uppercase tracking-widest">
                MRP ({currency})
              </label>
              <input
                name="mrp"
                type="number"
                step="0.01"
                defaultValue={selectedProduct?.mrp}
                required
                className="w-full px-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none font-bold  text-slate-600"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-black  text-slate-600 uppercase tracking-widest flex items-center gap-2">
              <AlignLeft size={14} /> Full Description
            </label>
            <textarea
              name="description"
              defaultValue={selectedProduct?.description}
              rows={4}
              className="w-full px-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none font-medium text-slate-600"
            />
          </div>

          <div className="flex gap-3 pt-6 sticky bottom-0 bg-white pb-2">
            <button
              aria-label="cancel update product"
              type="button"
              onClick={() => setIsEditModalOpen(false)}
              className="flex-1 px-6 py-4 rounded-2xl font-bold bg-slate-100 text-slate-500 hover:bg-slate-200 transition-all"
            >
              Cancel
            </button>
            <button
              aria-label="confirm update product"
              type="submit"
              disabled={isUpdating}
              className="flex-1 px-6 py-4 rounded-2xl font-black bg-blue-600 text-white shadow-xl hover:bg-blue-700 transition-all disabled:opacity-50"
            >
              {isUpdating ? "Saving Changes..." : "Save Product"}
            </button>
          </div>
        </form>
      </Modal>

      {products.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 bg-slate-50 rounded-[2.5rem] border-4 border-dashed border-slate-100 text-slate-300">
          <Package size={80} className="mb-4 opacity-10" />
          <p className="text-xl font-black uppercase tracking-tighter">
            Your inventory is empty
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto bg-white rounded-[2rem] border border-slate-100 shadow-xl shadow-slate-200/40">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-100 border-b border-slate-100">
                <th className="px-8 py-5 text-[10px] font-black  text-slate-600 uppercase tracking-widest">
                  Product Info
                </th>
                <th className="px-8 py-5 text-[10px] font-black  text-slate-600 uppercase tracking-widest hidden lg:table-cell">
                  Category
                </th>
                <th className="px-8 py-5 text-[10px] font-black  text-slate-600 uppercase tracking-widest">
                  Pricing
                </th>
                <th className="px-8 py-5 text-[10px] font-black  text-slate-600 uppercase tracking-widest text-center">
                  Stock
                </th>
                <th className="px-8 py-5 text-[10px] font-black  text-slate-600 uppercase tracking-widest text-right">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {products.map((product) => (
                <tr
                  key={product.id}
                  className="group hover:bg-blue-50/30 transition-all duration-300"
                >
                  <td className="px-8 py-6">
                    <div className="flex items-center gap-5">
                      <div className="flex -space-x-4 hover:space-x-1 transition-all duration-300 items-center">
                        {product.images.map((img, index) => (
                          <div
                            key={index}
                            className="relative w-12 h-12 shrink-0 rounded-xl overflow-hidden border-2 border-white shadow-sm ring-1 ring-slate-100 group-hover:scale-110 transition-transform"
                            style={{ zIndex: product.images.length - index }}
                          >
                            <Image
                              fill
                              className="object-cover"
                              src={img}
                              alt={product.name}
                            />
                          </div>
                        ))}
                      </div>
                      <div className="flex flex-col ml-2">
                        <span className="font-black text-slate-800 text-sm group-hover:text-blue-600 transition-colors line-clamp-1">
                          {product.name}
                        </span>
                        <span className="text-[10px] font-bold  text-slate-600 uppercase">
                          SKU: {product.id.slice(-8)}
                        </span>
                      </div>
                    </div>
                  </td>
                  <td className="px-8 py-6 hidden lg:table-cell">
                    <span className="px-3 py-1 bg-slate-100 text-slate-500 rounded-full text-[10px] font-black uppercase border border-slate-200">
                      {product.category?.name || "General"}
                    </span>
                  </td>
                  <td className="px-8 py-6">
                    <div className="flex flex-col">
                      <span className="text-sm font-black text-slate-800">
                        {currency}
                        {product.price.toLocaleString()}
                      </span>
                      <span className="text-[10px] font-bold text-slate-600 line-through">
                        {currency}
                        {product.mrp.toLocaleString()}
                      </span>
                    </div>
                  </td>
                  <td className="px-8 py-6 text-center">
                    <span
                      className={`text-xs font-black px-4 py-1 rounded-lg ${
                        product.stock > 0
                          ? "bg-green-50 text-green-600"
                          : "bg-red-50 text-red-600"
                      }`}
                    >
                      {product.stock}
                    </span>
                  </td>
                  <td className="px-8 py-6">
                    <div className="flex justify-end gap-3">
                      <button
                        aria-label=" update product"
                        onClick={() => {
                          setSelectedProduct(product);
                          setEditImages([null, null, null, null]);
                          setIsEditModalOpen(true);
                        }}
                        className="p-3 bg-slate-50  text-slate-600 hover:text-blue-600 hover:bg-blue-50 rounded-2xl transition-all border border-slate-100"
                      >
                        <Pencil size={18} />
                      </button>
                      <button
                        aria-label=" delete product"
                        onClick={() => {
                          setSelectedProduct(product);
                          setIsDeleteModalOpen(true);
                        }}
                        className="p-3 bg-slate-50  text-slate-600 hover:text-red-500 hover:bg-red-50 rounded-2xl transition-all border border-slate-100"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
