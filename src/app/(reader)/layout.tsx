import { READER_SETTINGS_INIT_SCRIPT } from "@/lib/reader-settings";

// 열람 화면 전용 틀. 일반 화면의 헤더·푸터((site) 그룹)를 쓰지 않고, 읽기 설정(글자 크기·줄간격·어두운 화면)을
// 이 요소([data-reader])에 적용한다. 상단바·하단 바·시트·팝오버가 모두 이 안에 있어 같은 테마를 따른다.
// 첫 요소의 인라인 스크립트가 hydration 전에 저장된 설정을 적용해 첫 화면에서 바뀌며 깜빡이지 않게 한다.
export default function ReaderLayout({ children }: LayoutProps<"/">) {
  return (
    <div data-reader className="min-h-dvh bg-paper text-ink">
      <script dangerouslySetInnerHTML={{ __html: READER_SETTINGS_INIT_SCRIPT }} />
      {children}
    </div>
  );
}
