"use client";
import { useEffect, useState, useCallback } from "react";
import { toast } from "react-hot-toast";
import {
  Trash2,
  Layers,
  Plus,
  Package,
  AlertTriangle,
  Loader2,
} from "lucide-react";
import { useAuth } from "@clerk/nextjs";
import { handleClientError } from "@/lib/handleClientError";
import Modal from "@/components/Modal";
import { getCategories } from "@/lib/api/category.api";
import { createCategory, deleteCategory } from "@/lib/api/admin/category.api";
import { categorySchema } from "@/lib/validation/schemas";

export default function AdminCategories() {
  const { getToken } = useAuth();
  const [categories, setCategories] = useState([]);
  const [name, setName] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  const [isCreating, setIsCreating] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [errors, setErrors] = useState({});

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [categoryToDelete, setCategoryToDelete] = useState(null);

  const fetchCategories = useCallback(async () => {
    try {
      setIsLoading(true);
      const data = await getCategories();
      setCategories(data.categories || []);
    } catch (error) {
      toast.error(handleClientError(error));
    } finally {
      setIsLoading(false);
    }
  }, []);

  const handleAddCategory = async (e) => {
    e.preventDefault();

    const result = categorySchema.safeParse({ name });

    if (!result.success) {
      const formattedErrors = {};
      result.error.issues.forEach((err) => {
        formattedErrors[err.path[0]] = err.message;
      });
      setErrors(formattedErrors);
      return toast.error(formattedErrors.name || "Check inputs");
    }

    setErrors({});
    setIsCreating(true);
    try {
      const token = await getToken();
      await createCategory(token, name.trim());

      setName("");
      await fetchCategories();
      toast.success("Category added!");
    } catch (error) {
      toast.error(handleClientError(error));
    } finally {
      setIsCreating(false);
    }
  };

  const confirmDelete = async () => {
    setIsDeleting(true);
    try {
      const token = await getToken();
      await deleteCategory(token, categoryToDelete);

      await fetchCategories();
      toast.success("Category deleted");
      setIsModalOpen(false);
    } catch (error) {
      toast.error(handleClientError(error));
    } finally {
      setIsDeleting(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  return (
    <div className="max-w-6xl mx-auto space-y-10 mb-40 px-4 pt-10">
      <header className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold text-slate-900 tracking-tight">
          Category <span className="text-blue-600">Inventory</span>
        </h1>
        <p className="text-slate-600 text-sm">
          Organize your products into accessible collections.
        </p>
      </header>

      <div className="grid lg:grid-cols-12 gap-10 items-start">
        <section className="lg:col-span-4 bg-white p-6 rounded-[2rem] border border-slate-200 shadow-sm">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-blue-100 text-blue-600 rounded-xl">
              <Plus size={20} aria-hidden="true" />
            </div>
            <h2 className="font-bold text-slate-900 text-lg">Add New</h2>
          </div>

          <form onSubmit={handleAddCategory} className="space-y-4">
            <label className="block space-y-1 cursor-pointer">
              <span className="text-[10px] font-bold uppercase text-slate-600 ml-1">
                Category Name
              </span>
              <input
                type="text"
                placeholder="e.g. Electronics"
                aria-invalid={!!errors.name}
                className={`w-full p-3 bg-slate-50 border ${
                  errors.name
                    ? "border-red-500 ring-1 ring-red-50"
                    : "border-slate-100"
                } focus:ring-2 focus:ring-blue-100 rounded-2xl text-sm transition-all outline-none`}
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (errors.name) setErrors({});
                }}
                disabled={isCreating}
              />
              {errors.name && (
                <p className="text-red-600 text-[10px] font-bold ml-2">
                  {errors.name}
                </p>
              )}
            </label>

            <button
              disabled={isCreating}
              className="w-full py-4 bg-slate-900 text-white rounded-2xl font-bold hover:bg-blue-600 focus:ring-4 focus:ring-blue-100 transition-all shadow-lg shadow-slate-200 disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {isCreating ? (
                <>
                  <Loader2 className="animate-spin" size={18} />
                  <span>Saving...</span>
                </>
              ) : (
                "Create Category"
              )}
            </button>
          </form>
        </section>

        <section className="lg:col-span-8 space-y-4">
          <div className="flex items-center gap-3 px-2">
            <Layers className="text-blue-600" size={20} aria-hidden="true" />
            <h2 className="font-bold text-slate-900">Available Categories</h2>
          </div>

          <div className="bg-white border border-slate-200 rounded-[2.5rem] overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50/50">
                  <tr className="border-b border-slate-100">
                    <th className="p-5 font-bold text-slate-600 text-[10px] uppercase tracking-wider">
                      Category Name
                    </th>
                    <th className="p-5 font-bold text-slate-600 text-[10px] uppercase tracking-wider text-center">
                      Products
                    </th>
                    <th className="p-5 font-bold text-slate-600 text-[10px] uppercase tracking-wider text-right">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {isLoading ? (
                    <tr>
                      <td colSpan="3" className="p-10 text-center">
                        <div className="flex flex-col items-center gap-2 text-slate-600">
                          <Loader2 className="animate-spin" />
                          <span className="font-medium">
                            Loading categories...
                          </span>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    categories.map((cat) => (
                      <tr
                        key={cat.id}
                        className="hover:bg-slate-50/50 transition-colors group"
                      >
                        <td className="p-5 font-semibold text-slate-900">
                          {cat.name}
                        </td>
                        <td className="p-5 text-center">
                          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-slate-100 text-slate-700 rounded-full text-xs font-medium border border-slate-200">
                            <Package size={12} aria-hidden="true" />
                            {cat._count?.products || 0}
                          </div>
                        </td>
                        <td className="p-5 text-right">
                          <button
                            aria-label={`Delete category ${cat.name}`}
                            onClick={() => {
                              setCategoryToDelete(cat.id);
                              setIsModalOpen(true);
                            }}
                            className="p-2.5 text-slate-600 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all focus:ring-2 focus:ring-red-100"
                          >
                            <Trash2 size={18} />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={() => !isDeleting && setIsModalOpen(false)}
        title="Confirm Deletion"
      >
        <div className="flex flex-col items-center text-center p-2">
          <div className="p-4 bg-red-50 text-red-600 rounded-full mb-4">
            <AlertTriangle size={32} aria-hidden="true" />
          </div>
          <p className="text-slate-700 text-sm mb-8 leading-relaxed">
            Are you sure you want to delete this category? This action is
            <span className="font-bold text-red-600"> permanent </span>
            and may affect linked products.
          </p>

          <div className="flex gap-3 w-full">
            <button
              disabled={isDeleting}
              onClick={() => setIsModalOpen(false)}
              className="flex-1 py-3 px-4 bg-slate-100 text-slate-700 rounded-2xl font-bold hover:bg-slate-200 transition-all focus:ring-2 focus:ring-slate-200 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              disabled={isDeleting}
              onClick={confirmDelete}
              className="flex-1 py-3 px-4 bg-red-600 text-white rounded-2xl font-bold hover:bg-red-700 transition-all shadow-lg shadow-red-100 focus:ring-2 focus:ring-red-200 disabled:opacity-70 flex items-center justify-center gap-2"
            >
              {isDeleting ? (
                <>
                  <Loader2 className="animate-spin" size={18} />
                  <span>Deleting...</span>
                </>
              ) : (
                "Delete Now"
              )}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
