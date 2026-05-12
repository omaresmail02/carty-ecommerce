"use client";
import { assets } from "@/assets/assets";
import { useEffect, useState, useCallback } from "react";
import Image from "next/image";
import toast from "react-hot-toast";
import Loading from "@/components/Loading";
import { useAuth, useUser } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import { createStore, getSellerStatus } from "@/lib/api/store/store.api";
import { storeSchema } from "@/lib/validation/schemas";

export default function CreateStore() {
  const { user, isLoaded: userLoaded } = useUser();
  const { getToken } = useAuth();
  const router = useRouter();

  const [status, setStatus] = useState({
    alreadySubmitted: false,
    type: "",
    message: "",
    loading: true,
  });
  const [storeInfo, setStoreInfo] = useState({
    name: "",
    username: "",
    description: "",
    email: "",
    contact: "",
    address: "",
    image: null,
  });
  const [errors, setErrors] = useState({});

  const checkStatus = useCallback(async () => {
    try {
      const token = await getToken();
      const data = await getSellerStatus(token);
      if (data && ["approved", "rejected", "pending"].includes(data.status)) {
        setStatus({
          alreadySubmitted: true,
          type: data.status,
          message:
            data.status === "approved"
              ? "Your store is approved!"
              : "Request pending/rejected",
          loading: false,
        });
        if (data.status === "approved")
          setTimeout(() => router.push("/store"), 3000);
      } else {
        setStatus((prev) => ({ ...prev, loading: false }));
      }
    } catch (error) {
      setStatus((prev) => ({ ...prev, loading: false }));
    }
  }, [getToken, router]);

  useEffect(() => {
    if (userLoaded && user) checkStatus();
  }, [userLoaded, user, checkStatus]);

  const onChangeHandler = (e) => {
    const { name, value, files } = e.target;
    setStoreInfo((prev) => ({ ...prev, [name]: files ? files[0] : value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: null }));
  };

  const onSubmitHandler = async (e) => {
    e.preventDefault();

    // --- Zod Validation ---
    const result = storeSchema.safeParse(storeInfo);
    if (!result.success) {
      const formattedErrors = {};
      result.error.issues.forEach((err) => {
        formattedErrors[err.path[0]] = err.message;
      });
      setErrors(formattedErrors);
      return toast.error("Please fix the errors in the form");
    }

    const token = await getToken();
    const data = await createStore(storeInfo, token);
    toast.success("Request submitted successfully!");
    checkStatus();
  };

  if (!userLoaded || status.loading) return <Loading />;

  return (
    <div className="mx-6 min-h-[70vh] my-16">
      {!status.alreadySubmitted ? (
        <form
          onSubmit={onSubmitHandler}
          className="max-w-7xl mx-auto flex flex-col gap-4 text-slate-500"
        >
          <header>
            <h1 className="text-3xl text-slate-800 font-medium">
              Add Your Store
            </h1>
            <p className="max-w-lg mt-2">
              Fill in the details to start your journey.
            </p>
          </header>

          <div className="flex flex-col gap-2 mt-4">
            <span className="text-sm font-medium">Store Logo</span>
            <label className="cursor-pointer w-fit">
              <div
                className={`relative w-32 h-32 border-2 border-dashed rounded-lg flex items-center justify-center overflow-hidden transition-all ${errors.image ? "border-red-500" : "border-slate-300"}`}
              >
                <Image
                  src={
                    storeInfo.image
                      ? URL.createObjectURL(storeInfo.image)
                      : assets.upload_area
                  }
                  alt="Logo"
                  fill
                  className="object-cover p-1"
                />
              </div>
              <input
                type="file"
                name="image"
                accept="image/*"
                onChange={onChangeHandler}
                hidden
              />
            </label>
            {errors.image && (
              <span className="text-red-500 text-xs">{errors.image}</span>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full max-w-4xl mt-6">
            <InputField
              label="Username"
              name="username"
              value={storeInfo.username}
              onChange={onChangeHandler}
              error={errors.username}
            />
            <InputField
              label="Store Name"
              name="name"
              value={storeInfo.name}
              onChange={onChangeHandler}
              error={errors.name}
            />
            <InputField
              label="Support Email"
              name="email"
              type="email"
              value={storeInfo.email}
              onChange={onChangeHandler}
              error={errors.email}
            />
            <InputField
              label="Contact Number"
              name="contact"
              value={storeInfo.contact}
              onChange={onChangeHandler}
              error={errors.contact}
            />
          </div>

          <TextAreaField
            label="Description"
            name="description"
            value={storeInfo.description}
            onChange={onChangeHandler}
            error={errors.description}
          />
          <TextAreaField
            label="Address"
            name="address"
            value={storeInfo.address}
            onChange={onChangeHandler}
            error={errors.address}
          />

          <button
            className="bg-slate-800 text-white px-12 py-3 rounded-lg w-fit hover:bg-black transition-all active:scale-95 mt-6 shadow-lg"
            aria-label="Submit Store Request"
          >
            Submit Store Request
          </button>
        </form>
      ) : (
        <div className="min-h-[60vh] flex items-center justify-center text-2xl font-semibold">
          {status.message}
        </div>
      )}
    </div>
  );
}

const InputField = ({ label, error, ...props }) => (
  <div className="flex flex-col gap-1">
    <p className="text-sm font-medium">{label}</p>
    <input
      {...props}
      className={`border ${error ? "border-red-500" : "border-slate-300"} w-full p-2.5 rounded-lg outline-none transition-all focus:ring-2 focus:ring-slate-200`}
    />
    {error && <span className="text-red-500 text-xs">{error}</span>}
  </div>
);

const TextAreaField = ({ label, error, ...props }) => (
  <div className="w-full max-w-4xl flex flex-col gap-1">
    <p className="text-sm font-medium">{label}</p>
    <textarea
      {...props}
      rows={3}
      className={`border ${error ? "border-red-500" : "border-slate-300"} w-full p-2.5 rounded-lg outline-none resize-none transition-all focus:ring-2 focus:ring-slate-200`}
    />
    {error && <span className="text-red-500 text-xs">{error}</span>}
  </div>
);
