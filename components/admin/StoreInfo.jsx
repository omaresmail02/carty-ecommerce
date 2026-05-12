"use client";

import Image from "next/image";
import { MapPin, Mail, Phone, Calendar, User } from "lucide-react";

const StoreInfo = ({ store }) => {
  const statusStyles = {
    pending: "bg-amber-100 text-amber-900 border-amber-200",
    rejected: "bg-red-100 text-red-900 border-red-200",
    approved: "bg-emerald-100 text-emerald-900 border-emerald-200",
  };

  return (
    <article className="flex-1 space-y-6 text-slate-700">
      <header className="flex flex-col sm:flex-row items-center gap-5">
        <div className="relative group">
          <Image
            width={80}
            height={80}
            src={store.logo}
            alt={`Logo of ${store.name}`}
            className="size-20 object-contain shadow-md rounded-full border-2 border-white ring-1 ring-slate-100 transition-transform group-hover:scale-105"
            priority
          />
        </div>

        <div className="text-center sm:text-left space-y-1">
          <div className="flex flex-wrap justify-center sm:justify-start items-center gap-3">
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">
              {store.name}
            </h1>
            <span
              className={`text-xs font-bold px-3 py-0.5 rounded-full border ${statusStyles[store.status] || statusStyles.pending}`}
            >
              {store.status.toUpperCase()}
            </span>
          </div>
          <p className="text-sm text-indigo-600 font-medium tracking-wide">
            @{store.username}
          </p>
        </div>
      </header>

      <p className="text-slate-600 leading-relaxed max-w-2xl text-[15px]">
        {store.description}
      </p>

      <section className="grid gap-3" aria-label="Contact Information">
        {[
          { icon: MapPin, text: store.address, label: "Location" },
          { icon: Phone, text: store.contact, label: "Phone number" },
          { icon: Mail, text: store.email, label: "Email address" },
        ].map((item, idx) => (
          <div key={idx} className="flex items-center gap-3 group">
            <item.icon
              size={18}
              className="text-slate-400 group-hover:text-indigo-500 transition-colors"
              aria-hidden="true"
            />
            <span className="text-sm font-medium text-slate-700">
              {item.text}
            </span>
          </div>
        ))}
      </section>

      <hr className="border-slate-100" />

      <footer className="space-y-4">
        <div className="flex items-center gap-2 text-xs font-bold text-slate-600 uppercase tracking-widest">
          <Calendar size={14} />
          <span>
            Applied on{" "}
            {new Date(store.createdAt).toLocaleDateString(undefined, {
              dateStyle: "long",
            })}
          </span>
        </div>

        <div className="inline-flex items-center gap-3 p-3 bg-slate-50 rounded-2xl border border-slate-100">
          <Image
            width={40}
            height={40}
            src={store.user.image.trim()}
            alt={store.user.name}
            className="size-10 rounded-full object-cover ring-2 ring-white shadow-sm"
          />
          <div className="pr-4">
            <div className="flex items-center gap-1.5">
              <span className="text-sm font-bold text-slate-900">
                {store.user.name}
              </span>
              <User size={12} className="text-indigo-500" />
            </div>
            <p className="text-xs text-slate-600 font-medium">
              {store.user.email}
            </p>
          </div>
        </div>
      </footer>
    </article>
  );
};

export default StoreInfo;
