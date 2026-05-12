"use client";

import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  PlusSquare,
  Package,
  ClipboardList,
  Store,
  ChevronRight,
  Settings,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";

const StoreSidebar = ({ storeInfo }) => {
  const pathname = usePathname();

  const sidebarLinks = [
    { name: "Dashboard", href: "/store", icon: LayoutDashboard },
    { name: "Add Product", href: "/store/add-product", icon: PlusSquare },
    { name: "Manage Products", href: "/store/manage-product", icon: Package },
    { name: "Orders", href: "/store/orders", icon: ClipboardList },
  ];

  return (
    <aside
      role="navigation"
      aria-label="Store Management Sidebar"
      className="flex h-screen flex-col bg-white border-r border-slate-200 sm:min-w-64 max-w-64 sticky top-0 transition-all duration-300"
    >
      <div className="p-6 flex flex-col items-center gap-3 border-b border-slate-100">
        <div className="relative group">
          <div className="absolute -inset-1 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-2xl blur opacity-10 group-hover:opacity-25 transition duration-500"></div>
          <div className="w-14 h-14 relative flex-shrink-0 bg-slate-50 rounded-2xl overflow-hidden border border-slate-200 shadow-sm">
            {storeInfo?.logo ? (
              <Image
                src={storeInfo.logo}
                fill
                className="object-cover"
                alt={`${storeInfo.name} logo`}
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-slate-400">
                <Store size={24} aria-hidden="true" />
              </div>
            )}
          </div>
        </div>

        <div className="flex flex-col items-center text-center">
          <span className="text-sm font-bold text-slate-900 line-clamp-1 px-2">
            {storeInfo?.name || "My Store"}
          </span>
          <div className="flex items-center gap-1.5 mt-1">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <span className="text-[10px] text-emerald-700 font-bold uppercase tracking-tighter">
              Store Active
            </span>
          </div>
        </div>
      </div>

      <nav className="flex-1 px-3 pt-8 space-y-1.5">
        <p className="text-[10px] font-bold text-slate-700 uppercase tracking-widest px-4 mb-4">
          Main Menu
        </p>

        {sidebarLinks.map((link, index) => {
          const isActive = pathname === link.href;

          return (
            <Link
              key={index}
              href={link.href}
              aria-current={isActive ? "page" : undefined}
              aria-label={`Navigate to ${link.name}`}
              className={`
                group relative flex items-center gap-3 px-4 py-3.5 rounded-2xl transition-all duration-200
                ${
                  isActive
                    ? "bg-blue-600 text-white shadow-lg shadow-blue-100"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                }
              `}
            >
              <link.icon
                size={18}
                aria-hidden="true"
                className={`transition-colors ${
                  isActive
                    ? "text-white"
                    : "text-slate-500 group-hover:text-slate-700"
                }`}
              />
              <span className="max-sm:hidden tracking-tight font-medium">
                {link.name}
              </span>

              {isActive && (
                <ChevronRight
                  size={14}
                  aria-hidden="true"
                  className="ml-auto max-sm:hidden text-white opacity-80"
                />
              )}
            </Link>
          );
        })}
      </nav>

      <div className="p-4 mt-auto">
        <div
          className="bg-slate-50 rounded-[2rem] p-4 border border-slate-200 group cursor-pointer hover:bg-white hover:shadow-md transition-all duration-300"
          role="contentinfo"
        >
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center text-slate-600">
              <Settings
                size={14}
                aria-hidden="true"
                className="group-hover:rotate-90 transition-transform duration-500"
              />
            </div>
            <div className="flex flex-col max-sm:hidden">
              <p className="text-[10px] font-bold text-slate-600 uppercase leading-none mb-1">
                Role
              </p>
              <p className="text-xs font-bold text-slate-800 leading-none">
                Verified Seller
              </p>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
};

export default StoreSidebar;
