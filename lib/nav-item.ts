import { cn } from "@/lib/utils";

/** 사이드바 메뉴 행 공통 스타일 (NavLink, 화면 모드 메뉴 등) */
export function navItemClass(active = false, className?: string) {
  return cn(
    "relative flex h-10 w-full items-center gap-2.5 rounded-sm px-3 text-sm transition-colors",
    active
      ? "bg-sidebar-accent font-medium text-sidebar-accent-foreground"
      : "text-muted-foreground hover:bg-sidebar-accent/60 hover:text-sidebar-foreground",
    className,
  );
}
