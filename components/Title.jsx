"use client";
import { ArrowRight } from "lucide-react";
import Link from "next/link";

const Title = ({
  title,
  description,
  visibleButton = true,
  href = "#",
  buttonTitle,
}) => {
  return (
    <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
      <div className="flex flex-col">
        <h2 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tighter">
          {title}
        </h2>
        <p className="text-slate-600 font-medium mt-2 max-w-xl leading-relaxed">
          {description}
        </p>
      </div>

      {visibleButton && (
        <Link
          aria-label={buttonTitle}
          href={href}
          className="group flex items-center gap-2 text-sm font-bold text-slate-600 hover:text-blue-700 transition-all whitespace-nowrap"
        >
          {buttonTitle}
          <div className="size-8 rounded-full bg-slate-100 flex items-center justify-center group-hover:bg-blue-100 group-hover:text-blue-700 transition-colors">
            <ArrowRight
              size={16}
              className="group-hover:translate-x-0.5 transition-transform"
            />
          </div>
        </Link>
      )}
    </div>
  );
};

export default Title;
