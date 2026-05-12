const ShimmerBase = ({ className }) => (
  <div
    className={`relative overflow-hidden bg-slate-200 before:absolute before:inset-0 before:-translate-x-full before:animate-[shimmer_2s_infinite] before:bg-gradient-to-r before:from-transparent before:via-white/20 before:to-transparent ${className}`}
  />
);

export const SkeletonCard = () => {
  return (
    <div className="w-full">
      <ShimmerBase className="h-64 w-full rounded-[2rem]" />
      <div className="mt-4 space-y-3 px-2">
        <ShimmerBase className="h-5 w-3/4 rounded-lg" />
        <div className="flex justify-between items-center">
          <ShimmerBase className="h-4 w-1/4 rounded-lg" />
          <ShimmerBase className="size-8 rounded-full" />
        </div>
      </div>
    </div>
  );
};

export const CategoryPageSkeleton = () => {
  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12 bg-slate-50 p-8 rounded-[2.5rem] border border-slate-100">
          <div className="flex items-center gap-4">
            <ShimmerBase className="size-14 rounded-2xl shadow-sm" />
            <div className="space-y-3">
              <ShimmerBase className="h-7 w-40 rounded-lg" />
              <ShimmerBase className="h-4 w-56 rounded-lg" />
            </div>
          </div>
          <ShimmerBase className="h-11 w-32 rounded-xl" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {Array.from({ length: 8 }).map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      </div>
    </div>
  );
};

export const ProductPageSkeleton = () => {
  return (
    <div className="max-w-7xl mx-auto px-6 py-10">
      <div className="grid md:grid-cols-2 gap-12">
        <ShimmerBase className="h-[500px] w-full rounded-[3rem]" />

        <div className="flex flex-col justify-center">
          <ShimmerBase className="h-10 w-3/4 rounded-xl mb-4" />
          <ShimmerBase className="h-6 w-1/4 rounded-lg mb-8" />

          <div className="space-y-3 mb-10">
            <ShimmerBase className="h-4 w-full rounded-md" />
            <ShimmerBase className="h-4 w-full rounded-md" />
            <ShimmerBase className="h-4 w-2/3 rounded-md" />
          </div>

          <div className="flex gap-4">
            <ShimmerBase className="h-14 w-full rounded-2xl" />
            <ShimmerBase className="h-14 w-20 rounded-2xl" />
          </div>
        </div>
      </div>
    </div>
  );
};

export const CartSkeleton = () => {
  return (
    <div className="min-h-screen bg-white pb-20 ">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex justify-between items-end border-b border-slate-100 pb-8">
          <div className="space-y-3">
            <ShimmerBase className="h-10 w-48 rounded-lg" />
            <ShimmerBase className="h-4 w-24 rounded-md" />
          </div>
          <ShimmerBase className="h-6 w-32 rounded-md" />
        </div>

        <div className="flex flex-col lg:flex-row gap-12 mt-10">
          <div className="flex-1">
            <div className="hidden md:grid grid-cols-12 pb-4 border-b border-slate-100 mb-4">
              <div className="col-span-6">
                <ShimmerBase className="h-4 w-32 rounded" />
              </div>
              <div className="col-span-2 text-center">
                <ShimmerBase className="h-4 w-16 mx-auto rounded" />
              </div>
              <div className="col-span-2 text-center">
                <ShimmerBase className="h-4 w-16 mx-auto rounded" />
              </div>
              <div className="col-span-2 text-right">
                <ShimmerBase className="h-4 w-16 ml-auto rounded" />
              </div>
            </div>

            <div className="divide-y divide-slate-50">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="grid grid-cols-1 md:grid-cols-12 items-center py-6 gap-4"
                >
                  <div className="col-span-6 flex gap-4">
                    <ShimmerBase className="size-24 rounded-xl flex-shrink-0" />
                    <div className="flex flex-col justify-center space-y-3 flex-1">
                      <ShimmerBase className="h-5 w-3/4 rounded" />
                      <ShimmerBase className="h-4 w-1/4 rounded" />
                    </div>
                  </div>

                  <div className="col-span-2 flex justify-center">
                    <ShimmerBase className="h-10 w-24 rounded-lg" />
                  </div>

                  <div className="col-span-2 hidden md:flex flex-col items-center space-y-2">
                    <ShimmerBase className="h-5 w-20 rounded" />
                    <ShimmerBase className="h-3 w-12 rounded" />
                  </div>

                  <div className="col-span-2 flex justify-end">
                    <ShimmerBase className="size-10 rounded-xl" />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <aside className="lg:w-[380px] w-full sticky top-24">
            <div className="bg-slate-50 p-8 border border-slate-100 rounded-[2.5rem] space-y-6">
              <ShimmerBase className="h-6 w-32 rounded" />
              <div className="space-y-4">
                <div className="flex justify-between">
                  <ShimmerBase className="h-4 w-20 rounded" />
                  <ShimmerBase className="h-4 w-16 rounded" />
                </div>
                <div className="flex justify-between">
                  <ShimmerBase className="h-4 w-24 rounded" />
                  <ShimmerBase className="h-4 w-16 rounded" />
                </div>
                <div className="pt-4 border-t border-slate-200 flex justify-between">
                  <ShimmerBase className="h-6 w-20 rounded" />
                  <ShimmerBase className="h-6 w-24 rounded" />
                </div>
              </div>
              <ShimmerBase className="h-14 w-full rounded-2xl mt-4" />
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
};

export const WishlistSkeleton = () => {
  return (
    <div className="max-w-6xl mx-auto px-4 py-12 min-h-screen bg-white">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-12 bg-slate-50 p-8 rounded-[2rem] border border-slate-100 gap-6">
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <ShimmerBase className="h-10 w-48 rounded-xl" />
            <ShimmerBase className="h-7 w-20 rounded-full" />
          </div>
          <ShimmerBase className="h-5 w-64 rounded-lg" />
        </div>

        <div className="flex items-center gap-3">
          <ShimmerBase className="h-12 w-28 rounded-2xl" />
          <ShimmerBase className="h-14 w-40 rounded-2xl shadow-sm" />
        </div>
      </div>

      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="flex flex-col md:flex-row items-center gap-8 p-6 bg-white border border-slate-100 rounded-[2rem]"
          >
            <div className="relative size-40 flex-shrink-0">
              <ShimmerBase className="w-full h-full rounded-2xl" />
              <ShimmerBase className="absolute top-2 left-2 h-6 w-20 rounded-lg" />
            </div>

            <div className="flex-1 space-y-4 w-full">
              <ShimmerBase className="h-8 w-3/4 rounded-lg" />

              <div className="flex items-center gap-4">
                <ShimmerBase className="h-6 w-16 rounded-md" />
                <ShimmerBase className="h-6 w-28 rounded-md" />
                <ShimmerBase className="h-6 w-32 rounded-md" />
              </div>

              <div className="space-y-2">
                <ShimmerBase className="h-4 w-full rounded-md" />
                <ShimmerBase className="h-4 w-2/3 rounded-md" />
              </div>
            </div>

            <div className="flex flex-row md:flex-col items-center gap-3 w-full md:w-auto">
              <div className="text-right space-y-2">
                <ShimmerBase className="h-9 w-24 ml-auto rounded-lg" />
                <ShimmerBase className="h-4 w-16 ml-auto rounded-md" />
              </div>

              <ShimmerBase className="flex-1 md:w-44 h-14 rounded-xl shadow-sm" />
              <ShimmerBase className="p-6 size-12 rounded-xl" />
            </div>
          </div>
        ))}
      </div>

      <div className="mt-16 flex justify-center">
        <ShimmerBase className="h-6 w-40 rounded-lg" />
      </div>
    </div>
  );
};

export const CategoriesMarqueeSkeleton = () => {
  return (
    <div className="flex gap-4 overflow-hidden py-4">
      {Array.from({ length: 10 }).map((_, i) => (
        <ShimmerBase
          key={i}
          className="flex-shrink-0 px-10 py-5 rounded-full w-32 h-12"
        />
      ))}
    </div>
  );
};
