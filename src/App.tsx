import { useViewportHeight } from "@/hooks/useViewportHeight";
import { useBGM } from "@/hooks/useBGM";
import { content } from "@/content/content";
import { MuteToggle } from "@/components/MuteToggle/MuteToggle";
import { Pager } from "@/components/Pager/Pager";
import { Opening } from "@/sections/Opening/Opening";
import { OurStart } from "@/sections/OurStart/OurStart";
import { InvitationBridge } from "@/sections/InvitationBridge/InvitationBridge";
import { ProposeZone } from "@/sections/ProposeZone/ProposeZone";
import { Ending } from "@/sections/Ending/Ending";

/**
 * 페이지 조립 (CONTRACT: 섹션 순서 = 확정된 6섹션 흐름).
 * BGM 컨트롤러는 여기서 1회 생성 → 오프닝 첫 터치에서 unlock, MuteToggle 가 제어.
 */
export default function App() {
  useViewportHeight();
  const bgm = useBGM(content.bgm?.src);

  return (
    <>
      <MuteToggle bgm={bgm} />
      <Pager>
        <Opening onEnter={bgm.unlock} />
        <OurStart />
        <InvitationBridge />
        <ProposeZone />
        <Ending />
      </Pager>
    </>
  );
}
