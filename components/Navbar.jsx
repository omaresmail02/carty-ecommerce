"use client";
import {
  ShoppingCart,
  Menu,
  X,
  Heart,
  ChevronRight,
  Search,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { useState, useEffect, useRef } from "react";
import { useSelector } from "react-redux";
import { useUser, UserButton, useClerk } from "@clerk/nextjs";
import { selectUniqueItemsCount } from "@/lib/features/cart/cartSlice";
import { selectWishlistCount } from "@/lib/features/wishlist/wishlistSlice";
import StoreLogo from "./StoreLogo";
import SearchBar from "./SearchBar";

const Navbar = () => {
  const router = useRouter();
  const pathname = usePathname();
  const { user } = useUser();
  const { openSignIn } = useClerk();

  const [search, setSearch] = useState("");
  const [openMenu, setOpenMenu] = useState(false);
  const [isSearchingMobile, setIsSearchingMobile] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [showResultsDesktop, setShowResultsDesktop] = useState(false);
  const searchRefDesktop = useRef(null);

  const allProducts = useSelector((state) => state.product.list);
  const wishlistCount = useSelector(selectWishlistCount);
  const cartCount = useSelector(selectUniqueItemsCount);

  const searchResults = search.trim()
    ? allProducts
        .filter((p) => p.name.toLowerCase().includes(search.toLowerCase()))
        .slice(0, 6)
    : [];

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    const handleClickOutside = (e) => {
      if (
        searchRefDesktop.current &&
        !searchRefDesktop.current.contains(e.target)
      ) {
        setShowResultsDesktop(false);
      }
    };

    window.addEventListener("scroll", handleScroll);
    document.addEventListener("mousedown", handleClickOutside);

    document.body.style.overflow =
      openMenu || isSearchingMobile ? "hidden" : "unset";

    return () => {
      window.removeEventListener("scroll", handleScroll);
      document.removeEventListener("mousedown", handleClickOutside);
      document.body.style.overflow = "unset";
    };
  }, [openMenu, isSearchingMobile]);

  const handleSearchSubmit = (e) => {
    if (e) e.preventDefault();
    if (!search.trim()) return;
    router.push(`/shop?search=${encodeURIComponent(search)}`);
    setIsSearchingMobile(false);
    setShowResultsDesktop(false);
    setSearch("");
  };

  const navLinks = [
    { name: "Home", href: "/" },
    { name: "Shop", href: "/shop" },
    { name: "About", href: "/#" },
    { name: "Contact", href: "/#" },
  ];

  const userRole = user?.publicMetadata?.role;

  return (
    <>
      <div
        className={`transition-all duration-300 ${scrolled ? "h-[64px] md:h-[80px]" : "h-0"}`}
      />

      <nav
        className={`fixed top-0 w-full z-[100] transition-all duration-300 ${
          scrolled
            ? "bg-white/90 backdrop-blur-md shadow-md py-2"
            : "bg-white py-4 shadow-sm"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          <div className="flex items-center justify-between h-12">
            <StoreLogo />

            <div className="hidden md:flex items-center gap-8">
              <div className="flex items-center gap-6 text-[15px] font-semibold">
                {navLinks.map((link) => (
                  <Link
                    aria-label={`${link.name} link`}
                    key={link.name}
                    href={link.href}
                    className={`relative py-1 transition-all group ${pathname === link.href ? "text-indigo-700" : "text-slate-600 hover:text-indigo-600"}`}
                  >
                    {link.name}
                    {pathname === link.href && (
                      <motion.div
                        layoutId="nav-underline"
                        className="absolute -bottom-1 left-0 w-full h-0.5 bg-indigo-600 rounded-full"
                      />
                    )}
                  </Link>
                ))}
              </div>

              <div ref={searchRefDesktop}>
                <SearchBar
                  search={search}
                  setSearch={setSearch}
                  results={searchResults}
                  showResults={showResultsDesktop}
                  setShowResults={setShowResultsDesktop}
                  onSubmit={handleSearchSubmit}
                  onClose={() => setShowResultsDesktop(false)}
                />
              </div>

              <div className="flex items-center gap-2 border-l pl-6 border-slate-200">
                {user && userRole === "admin" && (
                  <Link
                    href="/admin"
                    className="text-xs font-bold bg-amber-100 text-amber-700 px-3 py-1.5 rounded-lg hover:bg-amber-200 transition-colors"
                  >
                    Admin Panel
                  </Link>
                )}

                {user && userRole === "seller" && (
                  <Link
                    href="/store"
                    className="text-xs font-bold bg-emerald-100 text-emerald-700 px-3 py-1.5 rounded-lg hover:bg-emerald-200 transition-colors"
                  >
                    Seller Hub
                  </Link>
                )}
                <Link
                  aria-label="wishlist"
                  href="/wishlist"
                  className="relative p-2 text-slate-600 hover:text-red-500 transition-colors"
                >
                  <Heart
                    size={24}
                    className={
                      wishlistCount > 0 ? "fill-red-500 text-red-500" : ""
                    }
                  />
                  {wishlistCount > 0 && (
                    <span className="absolute top-0 right-0 bg-red-500 text-white text-[10px] w-4 h-4 flex items-center justify-center rounded-full ring-2 ring-white">
                      {wishlistCount}
                    </span>
                  )}
                </Link>

                <Link
                  aria-label="cart"
                  href="/cart"
                  className="relative p-2 text-slate-600 hover:text-indigo-600 transition-colors"
                >
                  <ShoppingCart size={24} />
                  {cartCount > 0 && (
                    <span className="absolute top-0 right-0 bg-indigo-600 text-white text-[10px] w-4 h-4 flex items-center justify-center rounded-full ring-2 ring-white">
                      {cartCount}
                    </span>
                  )}
                </Link>

                <div className="ml-2">
                  {!user ? (
                    <button
                      aria-label="login"
                      onClick={openSignIn}
                      className="bg-indigo-600 text-white px-6 py-2.5 rounded-xl text-sm font-bold shadow-lg hover:bg-indigo-700 active:scale-95 transition-all"
                    >
                      Login
                    </button>
                  ) : (
                    <UserButton />
                  )}
                </div>
              </div>
            </div>

            <div className="md:hidden flex items-center gap-1">
              <button
                aria-label="search products"
                onClick={() => setIsSearchingMobile(true)}
                className="p-2.5 text-slate-700 active:bg-slate-100 rounded-full transition-all"
              >
                <Search size={24} />
              </button>
              <button
                aria-label="open navbar menu"
                onClick={() => setOpenMenu(true)}
                className="p-2.5 text-slate-800 bg-slate-50 rounded-full active:scale-90 transition-all"
              >
                <Menu size={26} />
              </button>
            </div>
          </div>
        </div>

        <AnimatePresence>
          {isSearchingMobile && (
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "tween", ease: "easeInOut", duration: 0.3 }}
              className="fixed inset-0 bg-white z-[150] md:hidden"
            >
              <SearchBar
                isMobile
                search={search}
                setSearch={setSearch}
                results={searchResults}
                onClose={() => {
                  setIsSearchingMobile(false);
                  setSearch("");
                }}
                onSubmit={handleSearchSubmit}
              />
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {openMenu && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setOpenMenu(false)}
                className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[130] md:hidden"
              />
              <motion.div
                initial={{ x: "100%" }}
                animate={{ x: 0 }}
                exit={{ x: "100%" }}
                transition={{ type: "spring", damping: 25, stiffness: 200 }}
                className="fixed inset-y-0 right-0 w-[85%] max-w-sm bg-white z-[140] md:hidden shadow-2xl flex flex-col"
              >
                <div className="p-5 flex items-center justify-between border-b">
                  <StoreLogo />
                  <button
                    aria-label="close navbar menu"
                    onClick={() => setOpenMenu(false)}
                    className="p-2 bg-slate-50 rounded-full"
                  >
                    <X size={22} />
                  </button>
                </div>
                <div className="flex-1 p-4 overflow-y-auto">
                  {navLinks.map((link) => (
                    <Link
                      aria-label={`${link.name} link`}
                      key={link.name}
                      href={link.href}
                      onClick={() => setOpenMenu(false)}
                      className={`flex items-center justify-between p-4 rounded-2xl mb-1 transition-all ${
                        pathname === link.href
                          ? "bg-indigo-50 text-indigo-700 font-bold"
                          : "text-slate-700 active:bg-slate-50"
                      }`}
                    >
                      <span className="text-lg">{link.name}</span>
                      <ChevronRight size={18} className="opacity-30" />
                    </Link>
                  ))}
                </div>
                <div className="p-4 bg-slate-50 border-t flex flex-col gap-3">
                  <div className="grid grid-cols-2 gap-3">
                    <Link
                      aria-label="cart"
                      href="/cart"
                      onClick={() => setOpenMenu(false)}
                      className="bg-white p-4 rounded-2xl flex flex-col items-center border border-slate-100 shadow-sm active:scale-95 transition-all"
                    >
                      <div className="relative">
                        <ShoppingCart size={22} className="text-indigo-600" />
                        {cartCount > 0 && (
                          <span className="absolute -top-2 -right-2 bg-indigo-600 text-white text-[10px] w-5 h-5 flex items-center justify-center rounded-full">
                            {cartCount}
                          </span>
                        )}
                      </div>
                      <span className="text-xs mt-2 font-bold text-slate-600">
                        My Cart
                      </span>
                    </Link>
                    <Link
                      aria-label="wishlist"
                      href="/wishlist"
                      onClick={() => setOpenMenu(false)}
                      className="bg-white p-4 rounded-2xl flex flex-col items-center border border-slate-100 shadow-sm active:scale-95 transition-all"
                    >
                      <div className="relative">
                        <Heart
                          size={22}
                          className={
                            wishlistCount > 0
                              ? "fill-red-500 text-red-500"
                              : "text-slate-400"
                          }
                        />
                        {wishlistCount > 0 && (
                          <span className="absolute -top-2 -right-2 bg-red-500 text-white text-[10px] w-5 h-5 flex items-center justify-center rounded-full">
                            {wishlistCount}
                          </span>
                        )}
                      </div>
                      <span className="text-xs mt-2 font-bold text-slate-600">
                        Wishlist
                      </span>
                    </Link>
                  </div>
                  {!user ? (
                    <button
                      aria-label="Sign In to Account"
                      onClick={() => {
                        setOpenMenu(false);
                        openSignIn();
                      }}
                      className="w-full bg-indigo-600 text-white py-4 rounded-2xl font-bold active:scale-[0.98] transition-all"
                    >
                      Sign In to Account
                    </button>
                  ) : (
                    <div className="bg-white p-3 rounded-2xl flex items-center justify-between border border-slate-100">
                      <div className="flex items-center gap-3 font-bold text-slate-700 text-sm">
                        <UserButton /> Manage Profile
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </nav>
    </>
  );
};

export default Navbar;
