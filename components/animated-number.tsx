"use client";

import { useEffect, useRef, useState } from "react";

type Props = {
  value: number;
  /** 애니메이션 시간(ms) */
  duration?: number;
  className?: string;
};

const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);

/** 값이 바뀌면 현재 표시 중인 숫자에서 새 값까지 올라가거나 내려가며 보여주는 숫자 */
export default function AnimatedNumber({
  value,
  duration = 600,
  className,
}: Props) {
  const [display, setDisplay] = useState(value);
  // 애니메이션 도중 값이 또 바뀌어도 현재 화면 값에서 이어서 시작
  const currentRef = useRef(value);

  useEffect(() => {
    const from = currentRef.current;
    if (from === value) return;

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = reduceMotion ? 1 : Math.min((now - start) / duration, 1);
      const next = Math.round(from + (value - from) * easeOutCubic(t));
      currentRef.current = next;
      setDisplay(next);
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, duration]);

  return (
    <span className={className} aria-label={value.toLocaleString()}>
      {display.toLocaleString()}
    </span>
  );
}
