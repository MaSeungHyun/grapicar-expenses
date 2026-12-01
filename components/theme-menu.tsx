"use client";

import { Check, Monitor, Moon, Sun } from "lucide-react";
import { DropdownMenu } from "radix-ui";
import { useTheme } from "next-themes";
import { useSyncExternalStore } from "react";
import { navItemClass } from "@/lib/nav-item";
import { cn } from "@/lib/utils";

const THEMES = [
  { value: "light", label: "라이트", icon: Sun },
  { value: "dark", label: "다크", icon: Moon },
  { value: "system", label: "시스템 설정", icon: Monitor },
];

const subscribe = () => () => {};

/** 사이드바 메뉴 행 형태의 화면 모드(테마) 선택 */
export default function ThemeMenu({ className }: { className?: string }) {
  const { theme, setTheme } = useTheme();
  // SSR/hydration 불일치 방지: 클라이언트에서만 실제 테마를 반영
  const mounted = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
  const current = THEMES.find((t) => t.value === (mounted ? theme : "system"));
  const CurrentIcon = current?.icon ?? Monitor;

  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        <button
          type="button"
          className={navItemClass(false, cn("cursor-pointer", className))}
        >
          <CurrentIcon className="size-4" />
          <span className="flex-1 text-left">화면 모드</span>
          <span className="text-xs">{current?.label}</span>
        </button>
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="start"
          side="top"
          sideOffset={8}
          className="z-50 min-w-44 rounded-sm border border-border bg-popover p-1 text-popover-foreground shadow-md"
        >
          <DropdownMenu.RadioGroup value={theme} onValueChange={setTheme}>
            {THEMES.map(({ value, label, icon: Icon }) => (
              <DropdownMenu.RadioItem
                key={value}
                value={value}
                className="flex cursor-pointer items-center gap-2 rounded-sm px-2 py-2 text-sm outline-none data-[highlighted]:bg-accent data-[highlighted]:text-accent-foreground"
              >
                <Icon className="size-4 text-muted-foreground" />
                <span className="flex-1">{label}</span>
                <DropdownMenu.ItemIndicator>
                  <Check className="size-4 text-primary" />
                </DropdownMenu.ItemIndicator>
              </DropdownMenu.RadioItem>
            ))}
          </DropdownMenu.RadioGroup>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
