import type { Gender } from "../model/schemas";

/**
 * 성별 표시. 색만으로 구분하지 않도록 모양도 다르게 한다 (남 ■ / 여 ●).
 */
export default function GenderMark({
  gender,
  className = "",
}: {
  gender: Gender;
  className?: string;
}) {
  const isMale = gender === "M";
  return (
    <span
      role="img"
      aria-label={isMale ? "남성" : "여성"}
      className={`inline-block h-2 w-2 shrink-0 ${
        isMale ? "rounded-[1px] bg-info" : "rounded-full bg-secondary"
      } ${className}`.trim()}
    />
  );
}
