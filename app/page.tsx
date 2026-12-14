import { Suspense } from "react";
import { HomeClient } from "@/components/HomeClient";

function HomeFallback() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-emerald-950 text-white">
      <p className="text-base font-semibold text-amber-300">
        Memuat prototipe PT Safar Mulia Nusantara (SM Tour &amp; Travel)...
      </p>
    </div>
  );
}

export default function HomePage() {
  return (
    <Suspense fallback={<HomeFallback />}>
      <HomeClient />
    </Suspense>
  );
}
