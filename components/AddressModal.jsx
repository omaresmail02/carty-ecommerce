"use client";
import { createAddress } from "@/lib/api/address.api";
import { addAddress } from "@/lib/features/address/addressSlice";
import { handleClientError } from "@/lib/handleClientError";
import { useAuth } from "@clerk/nextjs";
import { XIcon } from "lucide-react";
import { useState } from "react";
import { toast } from "react-hot-toast";
import { useDispatch } from "react-redux";

const AddressModal = ({ setShowAddressModal }) => {
  const { getToken } = useAuth();
  const dispatch = useDispatch();

  const [address, setAddress] = useState({
    firstName: "",
    lastName: "",
    email: "",
    street: "",
    city: "",
    governorate: "",
    postal: "",
    country: "",
    phone: "",
  });

  const handleAddressChange = (e) => {
    setAddress({
      ...address,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const token = await getToken();
      const data = await createAddress(token, address);
      dispatch(addAddress(data.newAddress));
      setShowAddressModal(false);
      return data;
    } catch (error) {
      throw error;
    }
  };

  return (
    <form
      onSubmit={(e) =>
        toast.promise(handleSubmit(e), {
          success: (data) => data.message || "Address added successfully",
          error: (error) => handleClientError(error),
          loading: "Adding Address...",
        })
      }
      className="fixed inset-0 z-50 bg-white/60 backdrop-blur h-screen flex items-center justify-center"
    >
      <div className="flex flex-col gap-5 text-slate-700 w-full max-w-sm mx-6">
        <h2 className="text-3xl ">
          Add New <span className="font-semibold">Address</span>
        </h2>
        <input
          name="firstName"
          onChange={handleAddressChange}
          value={address.firstName}
          className="p-2 px-4 outline-none border border-slate-200 rounded w-full"
          type="text"
          placeholder="Enter your first name"
          required
        />
        <input
          name="lastName"
          onChange={handleAddressChange}
          value={address.lastName}
          className="p-2 px-4 outline-none border border-slate-200 rounded w-full"
          type="text"
          placeholder="Enter your last name"
          required
        />
        <input
          name="email"
          onChange={handleAddressChange}
          value={address.email}
          className="p-2 px-4 outline-none border border-slate-200 rounded w-full"
          type="email"
          placeholder="Email address"
          required
        />
        <input
          name="street"
          onChange={handleAddressChange}
          value={address.street}
          className="p-2 px-4 outline-none border border-slate-200 rounded w-full"
          type="text"
          placeholder="Street"
          required
        />
        <div className="flex gap-4">
          <input
            name="city"
            onChange={handleAddressChange}
            value={address.city}
            className="p-2 px-4 outline-none border border-slate-200 rounded w-full"
            type="text"
            placeholder="City"
            required
          />
          <input
            name="governorate"
            onChange={handleAddressChange}
            value={address.governorate}
            className="p-2 px-4 outline-none border border-slate-200 rounded w-full"
            type="text"
            placeholder="Governorate"
            required
          />
        </div>
        <div className="flex gap-4">
          <input
            name="postal"
            onChange={handleAddressChange}
            value={address.postal}
            className="p-2 px-4 outline-none border border-slate-200 rounded w-full"
            type="text"
            placeholder="Postal code"
            required
          />
          <input
            name="country"
            onChange={handleAddressChange}
            value={address.country}
            className="p-2 px-4 outline-none border border-slate-200 rounded w-full"
            type="text"
            placeholder="Country"
            required
          />
        </div>
        <input
          name="phone"
          onChange={handleAddressChange}
          value={address.phone}
          className="p-2 px-4 outline-none border border-slate-200 rounded w-full"
          type="text"
          placeholder="Phone"
          required
        />
        <button
          aria-label="save address"
          className="bg-slate-800 text-white text-sm font-medium py-2.5 rounded-md hover:bg-slate-900 active:scale-95 transition-all"
        >
          SAVE ADDRESS
        </button>
      </div>
      <XIcon
        size={30}
        className="absolute top-5 right-5 text-slate-500 hover:text-slate-700 cursor-pointer"
        onClick={() => setShowAddressModal(false)}
      />
    </form>
  );
};

export default AddressModal;
