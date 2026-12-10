"use client";

import { useRef, useState, useEffect } from "react";
import { trackSearch } from "@/shared/analytics/events";

interface Props {
  gender: string;
  query: string;
  onGenderChange: (g: string) => void;
  onQueryChange: (q: string) => void;
}

const GENDERS = [
  { value: "all", label: "전체" },
  { value: "M", label: "남" },
  { value: "F", label: "여" },
];

export default function FilterBar({
  gender,
  query,
  onGenderChange,
  onQueryChange,
}: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [localQuery, setLocalQuery] = useState(query);
  const isComposingRef = useRef(false);

  const submitQuery = () => {
    const trimmed = localQuery.trim();
    onQueryChange(trimmed);
    trackSearch(trimmed);
  };

  useEffect(() => {
    if (!isComposingRef.current) {
      setLocalQuery(query);
    }
  }, [query]);

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
      <form
        role="search"
        className="relative flex-1"
        onSubmit={(e) => {
          e.preventDefault();
          if (!isComposingRef.current) submitQuery();
        }}
      >
        <input
          ref={inputRef}
          type="search"
          value={localQuery}
          onCompositionStart={() => {
            isComposingRef.current = true;
          }}
          onCompositionEnd={(e) => {
            isComposingRef.current = false;
            setLocalQuery(e.currentTarget.value);
          }}
          onChange={(e) => setLocalQuery(e.target.value)}
          placeholder="이름, 직업, 지역으로 찾기 (예: 22기 현숙)"
          aria-label="출연자 검색"
          className="h-12 w-full rounded-xl border hairline bg-base-100 pl-4 pr-20 text-[15px] placeholder:text-ink-3 focus:border-base-content focus:outline-none [&::-webkit-search-cancel-button]:hidden"
        />
        {localQuery ? (
          <button
            type="button"
            onClick={() => {
              setLocalQuery("");
              onQueryChange("");
              inputRef.current?.focus();
            }}
            aria-label="검색어 지우기"
            className="absolute right-11 top-1/2 h-8 w-8 -translate-y-1/2 cursor-pointer text-lg text-ink-3 hover:text-base-content"
          >
            ×
          </button>
        ) : null}
        <button
          type="submit"
          aria-label="검색"
          className="absolute right-2 top-1/2 grid h-8 w-8 -translate-y-1/2 cursor-pointer place-items-center rounded-lg bg-base-content text-base-100"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-4 w-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2.25}
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M21 21l-4.35-4.35M17 11A6 6 0 1 1 5 11a6 6 0 0 1 12 0z"
            />
          </svg>
        </button>
      </form>

      <div
        role="group"
        aria-label="성별 필터"
        className="flex h-10 shrink-0 self-start rounded-full border hairline bg-base-100 p-1 sm:self-auto"
      >
        {GENDERS.map((g) => (
          <button
            key={g.value}
            onClick={() => onGenderChange(g.value)}
            aria-pressed={gender === g.value}
            className={`cursor-pointer rounded-full px-4 text-sm font-bold transition-colors duration-150 ${
              gender === g.value
                ? "bg-base-content text-base-100"
                : "text-ink-2 hover:text-base-content"
            }`}
          >
            {g.label}
          </button>
        ))}
      </div>
    </div>
  );
}
