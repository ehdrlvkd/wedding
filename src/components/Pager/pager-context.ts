import { createContext } from "react";

/**
 * 섹션이 Pager(페이지 페이저) 안에 있는지 여부.
 * true 이면 페이지 전환(크로스페이드)을 Pager 가 담당하므로
 * Section 자체의 스크롤-reveal 은 비활성화한다.
 */
export const InPagerContext = createContext(false);
