"use client";

import { usePathname } from "next/navigation";
import {
  HomeIcon,
  ShieldCheckIcon,
  StoreIcon,
  TicketPercentIcon,
  LayoutGridIcon,
  ChevronRight,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useUser } from "@clerk/nextjs";

const AdminSidebar = () => {
  const { user, isLoaded } = useUser();
  const pathname = usePathname();

  const sidebarLinks = [
    { name: "Dashboard", href: "/admin", icon: HomeIcon },
    { name: "Stores", href: "/admin/stores", icon: StoreIcon },
    { name: "Approve Store", href: "/admin/approve", icon: ShieldCheckIcon },
    { name: "Coupons", href: "/admin/coupons", icon: TicketPercentIcon },
    { name: "Categories", href: "/admin/categories", icon: LayoutGridIcon },
  ];

  if (!isLoaded || !user) return null;

  return (
    <div className="flex h-screen flex-col gap-8 border-r border-slate-100 bg-white sm:min-w-64 sticky top-0 transition-all duration-300">
      <div className="flex flex-col gap-4 justify-center items-center pt-10 px-4 max-sm:hidden">
        <div className="relative group">
          <div className="absolute -inset-1 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-full blur opacity-25 group-hover:opacity-50 transition duration-1000"></div>
          <Image
            className="relative w-16 h-16 rounded-full border-2 border-white shadow-sm object-cover"
            src={user.imageUrl}
            alt="Admin"
            width={80}
            height={80}
          />
        </div>
        <div className="text-center">
          <p className="text-[10px] font-bold text-blue-600 uppercase tracking-widest mb-1">
            Administrator
          </p>
          <p className="text-sm font-bold text-slate-800 tracking-tight">
            {user.fullName || "Admin User"}
          </p>
        </div>
      </div>

      <nav className="flex flex-col gap-1 px-3 max-sm:mt-6">
        {sidebarLinks.map((link) => {
          const isActive = pathname === link.href;
          return (
            <Link
              aria-label={`Go to ${link.name}`}
              key={link.href}
              href={link.href}
              className={`
                group relative flex items-center gap-3 px-4 py-3.5 rounded-2xl transition-all duration-200
                ${
                  isActive
                    ? "bg-blue-600 text-white shadow-lg shadow-slate-200"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                }
              `}
            >
              <link.icon
                size={20}
                className={`${isActive ? "text-white" : "group-hover:scale-110 transition-transform"}`}
              />

              <span className="text-sm font-semibold max-sm:hidden tracking-wide">
                {link.name}
              </span>

              {isActive && (
                <ChevronRight
                  size={14}
                  className="ml-auto max-sm:hidden text-slate-400"
                />
              )}

              {isActive && (
                <span className="absolute bg-blue-500 right-0 top-3 bottom-3 w-1 sm:hidden rounded-l-full"></span>
              )}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto p-6 max-sm:hidden">
        <div className="bg-slate-100 rounded-2xl p-4 border border-slate-100">
          <p className="text-[10px] text-slate-600 font-medium leading-relaxed">
            Logged in as <br />
            <span className="text-slate-600 font-bold">
              {user.primaryEmailAddress?.emailAddress}
            </span>
          </p>
        </div>
      </div>
    </div>
  );
};

export default AdminSidebar;
