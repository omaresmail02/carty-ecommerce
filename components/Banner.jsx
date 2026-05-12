"use client";
import { useState, useEffect } from "react";
import toast from "react-hot-toast";
import Modal from "@/components/Modal";
import { Gift, Copy, Check } from "lucide-react";

export default function Banner() {
  const [isOpen, setIsOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const hasSeenBanner = localStorage.getItem("hasSeenPromoBanner");

    if (!hasSeenBanner) {
      const timer = setTimeout(() => {
        setIsOpen(true);
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, []);

  const closeAndMarkAsSeen = () => {
    setIsOpen(false);
    localStorage.setItem("hasSeenPromoBanner", "true");
  };

  const handleClaim = () => {
    navigator.clipboard.writeText("NEW20");
    setCopied(true);
    toast.success("Coupon copied to clipboard!");

    setTimeout(() => {
      closeAndMarkAsSeen();
      setCopied(false);
    }, 1200);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={closeAndMarkAsSeen}
      title="Special Offer! 🎉"
    >
      <div className="text-center space-y-6 py-4">
        <div className="w-20 h-20 bg-violet-100 text-violet-600 rounded-full flex items-center justify-center mx-auto mb-4 animate-bounce">
          <Gift size={40} />
        </div>

        <div className="space-y-2">
          <h2 className="text-2xl font-black text-slate-800">
            Get{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-600 to-[#E0724A]">
              20% OFF
            </span>
          </h2>
          <p className="text-slate-500 text-sm">
            Use this coupon code on your first order!
          </p>
        </div>

        <div className="bg-slate-50 border-2 border-dashed border-slate-200 p-4 rounded-2xl flex items-center justify-between">
          <span className="font-mono text-xl font-bold text-slate-700 tracking-widest">
            NEW20
          </span>
          <button
            aria-label="copy coupon"
            onClick={handleClaim}
            className="flex items-center gap-2 bg-slate-900 text-white px-4 py-2 rounded-xl text-xs font-bold hover:bg-violet-600 transition-all"
          >
            {copied ? (
              <>
                <Check size={14} /> Copied
              </>
            ) : (
              <>
                <Copy size={14} /> Copy Code
              </>
            )}
          </button>
        </div>
      </div>
    </Modal>
  );
}
