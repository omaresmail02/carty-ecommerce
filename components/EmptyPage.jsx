import Link from "next/link";

export const EmptyPage = ({ icon, title, text, link, linkTitle }) => {
  return (
    <div className="flex flex-col items-center justify-center min-h-[70vh] text-center px-4 animate-in fade-in zoom-in duration-500">
      <div className="relative mb-8 group">
        <div className="absolute inset-0 bg-blue-100 rounded-full scale-150 blur-3xl opacity-40 group-hover:opacity-70 transition-opacity" />
        <div className="relative transform group-hover:scale-110 transition-transform duration-300">
          {icon}
        </div>
      </div>
      <h2 className="text-3xl font-black text-slate-900 mb-3">{title}</h2>
      <p className="text-slate-500 max-w-sm mb-10 leading-relaxed font-medium">
        {text}
      </p>
      <Link
        aria-label={`Go to ${linkTitle}`}
        href={link}
        className="bg-slate-900 text-white px-12 py-4 rounded-2xl font-bold hover:bg-black hover:-translate-y-1 active:scale-95 transition-all shadow-2xl shadow-slate-200"
      >
        {linkTitle}
      </Link>
    </div>
  );
};
