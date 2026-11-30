"use client";

import { useEffect } from "react";

export default function Error({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="page-x mx-auto w-full max-w-screen-sm py-16 text-center">
      <h1 className="text-xl font-bold">화면을 불러오지 못했어요</h1>
      <p className="mt-2 text-[15px] text-black/60 dark:text-white/60">잠시 후 다시 시도해 주세요.</p>
      <button
        type="button"
        onClick={() => retry()}
        className="mt-6 min-h-11 rounded-xl bg-black px-5 text-base font-semibold text-white dark:bg-white dark:text-black"
      >
        다시 시도
      </button>
    </main>
  );
}
