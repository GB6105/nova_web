"use client";

import { useRef, useState } from "react";
import { IconButton } from "@/components/ui/icon-button";

// 작품 상세 표지 위 공유 버튼. navigator.share가 있으면 쓰고, 없으면 주소를 복사하고 aria-live로 알린다.
export function ShareButton({ title }: { title: string }) {
  const [message, setMessage] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  function announce(text: string) {
    setMessage(text);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setMessage(""), 3000);
  }

  async function share() {
    const url = window.location.href;
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ title, url });
      } catch {
        // 사용자가 공유 창을 닫은 경우(AbortError)를 포함해 별도로 알리지 않는다.
      }
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      announce("링크를 복사했어요");
    } catch {
      announce("링크를 복사하지 못했어요");
    }
  }

  return (
    <div className="relative">
      <IconButton icon="share" label="공유" onClick={share} className="text-on-image!" />
      <span
        role="status"
        aria-live="polite"
        className={
          message
            ? "nova-meta absolute top-full right-0 mt-(--space-2xs) rounded-full bg-scrim px-(--space-sm) py-(--space-2xs) whitespace-nowrap text-on-image"
            : "sr-only"
        }
      >
        {message}
      </span>
    </div>
  );
}
