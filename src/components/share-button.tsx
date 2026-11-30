"use client";

import { useRef, useState } from "react";
import { IconButton } from "@/components/ui/icon-button";

// 작품 상세 표지 위 공유 버튼. 공유 주소는 쿼리 없는 작품 주소(현재 origin + path)다.
// navigator.share가 있으면 쓰고, 없거나 실패하면(사용자 취소 제외) 주소를 복사하고 aria-live로 알린다.
export function ShareButton({ title, path }: { title: string; path: string }) {
  const [message, setMessage] = useState("");
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  // 같은 문구가 다시 나와도 보조 기술이 다시 읽도록 문구를 비웠다가 다시 넣는다.
  function announce(text: string) {
    timers.current.forEach(clearTimeout);
    setMessage("");
    timers.current = [
      setTimeout(() => setMessage(text), 100),
      setTimeout(() => setMessage(""), 3100),
    ];
  }

  async function copy(url: string) {
    try {
      await navigator.clipboard.writeText(url);
      announce("링크를 복사했어요");
    } catch {
      announce("링크를 복사하지 못했어요");
    }
  }

  async function share() {
    const url = `${window.location.origin}${path}`;
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ title, url });
        return;
      } catch (error) {
        // 사용자가 공유 창을 닫은 경우는 알리지 않는다. 그 밖의 실패는 복사로 넘긴다.
        if (error instanceof DOMException && error.name === "AbortError") return;
      }
    }
    await copy(url);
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
