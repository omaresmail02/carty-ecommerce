"use client";
import { UserButton, useUser } from "@clerk/nextjs";
import StoreLogo from "../StoreLogo";

const StoreNavbar = () => {
  const { user } = useUser();

  return (
    <nav className="h-16 flex items-center justify-between px-8 bg-white/80 backdrop-blur-md border-b border-slate-100 sticky top-0 z-50">
      <StoreLogo />

      <div className="flex items-center gap-5">
        <div className="h-4 w-[1px] bg-slate-200 mx-1" />

        <div className="flex items-center gap-3">
          <span className="text-sm font-medium text-slate-600 max-sm:hidden">
            {user?.firstName}
          </span>
          <div className="ring-2 ring-slate-50 rounded-full">
            <UserButton
              afterSignOutUrl="/"
              appearance={{
                elements: {
                  avatarBox: "w-8 h-8 rounded-full",
                },
              }}
            />
          </div>
        </div>
      </div>
    </nav>
  );
};

export default StoreNavbar;
