"use client";

import Loading from "@/components/Loading";
import { Suspense, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";

function LoadingContent() {
  const router = useRouter();

  const searchParams = useSearchParams();

  const nextUrl = searchParams.get("nextUrl");

  useEffect(() => {
    if (!nextUrl) return;

    const timer = setTimeout(() => {
      router.push(nextUrl);
    }, 3000);

    return () => clearTimeout(timer);
  }, [nextUrl, router]);

  return <Loading />;
}

export default function LoadingPage() {
  return (
    <Suspense fallback={<Loading />}>
      <LoadingContent />
    </Suspense>
  );
}
