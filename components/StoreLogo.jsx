import { Show } from "@clerk/nextjs";
import Link from "next/link";

export default function StoreLogo() {
  return (
    <div className="flex items-center">
      <Link
        href="/"
        className="flex items-center gap-2 group relative"
        aria-label="Carty Store Home"
      >
        <div className="w-8 h-8 bg-indigo-700 rounded-lg flex items-center justify-center transition-transform group-hover:rotate-6 shadow-sm">
          <span className="text-white text-sm font-black italic">C</span>
        </div>

        <span className="text-xl font-extrabold text-indigo-700 tracking-tight flex items-center gap-1">
          Carty
          <span className="font-semibold text-slate-700">Store</span>
        </span>

        <Show when={{ plan: "plus" }}>
          <span className="ml-1 bg-gradient-to-r from-indigo-500 to-indigo-800 text-[9px] text-white px-2 py-0.5 rounded-full shadow-sm font-black uppercase tracking-wider self-start mt-0.5">
            PLUS
          </span>
        </Show>
      </Link>
    </div>
  );
}
