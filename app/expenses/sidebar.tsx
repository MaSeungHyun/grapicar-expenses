"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import Image from "next/image";
import { FileText, Receipt, ScrollText } from "lucide-react";
import { usePatchUnread } from "@/lib/use-patch-unread";
import { LATEST_VERSION } from "@/lib/patch-notes";
import logo from "@/public/logo_grapicar@2x.png";
import { Button } from "@/components/ui/button";
import SettingsMenu from "@/components/settings-menu";
import { cn } from "@/lib/utils";
import userStore from "@/store/user";

const NAV = [
  { href: "/expenses", label: "경비 내역", icon: Receipt },
  { href: "/billing", label: "영수증 PDF", icon: FileText },
];

const PATCH_HREF = "/expenses/patch-notes";

function NavLink({
  href,
  active,
  icon: Icon,
  children,
  className,
}: {
  href: string;
  active: boolean;
  icon: typeof Receipt;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "relative flex h-10 items-center gap-2.5 rounded-sm px-3 text-sm transition-colors",
        active
          ? "bg-sidebar-accent font-medium text-sidebar-accent-foreground"
          : "text-muted-foreground hover:bg-sidebar-accent/60 hover:text-sidebar-foreground",
        className,
      )}
    >
      {active && (
        <span className="absolute inset-y-0 left-0 w-[3px] rounded-l-sm bg-primary" />
      )}
      <Icon className="size-4" />
      {children}
    </Link>
  );
}

export default function Sidebar() {
  const router = useRouter();
  const pathname = usePathname();
  const name = userStore((state) => state.name);
  const resetName = userStore((state) => state.resetName);
  const patchUnread = usePatchUnread(pathname === PATCH_HREF);

  const handleLogout = () => {
    resetName();
    document.cookie = "user=; path=/; max-age=0";
    router.push("/");
  };

  return (
    <aside className="flex w-full shrink-0 flex-col gap-4 border-b border-sidebar-border bg-sidebar px-4 py-3 text-sidebar-foreground md:sticky md:top-0 md:h-screen md:w-60 md:gap-7 md:border-r md:border-b-0 md:px-4 md:py-6">
      <div className="flex items-center justify-between gap-3 px-2">
        <Link href="/expenses" aria-label="GRAPICAR 경비">
          {/* 로고는 흰색 이미지: 라이트 모드에서는 반전해 어둡게 표시 */}
          <Image
            src={logo}
            alt="GRAPICAR"
            priority
            className="h-8 w-auto invert dark:invert-0"
          />
        </Link>
        <SettingsMenu />
      </div>

      <nav className="flex gap-1 md:flex-col">
        {NAV.map(({ href, label, icon }) => (
          <NavLink
            key={href}
            href={href}
            icon={icon}
            active={pathname === href}
            className="flex-1 md:flex-none"
          >
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="flex flex-col gap-3 md:mt-auto">
        <NavLink
          href={PATCH_HREF}
          icon={ScrollText}
          active={pathname === PATCH_HREF}
        >
          <span className="flex-1">패치노트</span>
          {patchUnread && (
            <span
              className="size-2 rounded-full bg-primary"
              aria-label="새 패치노트"
            />
          )}
          <span className="font-mono text-xs text-muted-foreground">
            v{LATEST_VERSION}
          </span>
        </NavLink>

        <div className="flex items-center gap-2 md:flex-col md:items-stretch md:gap-2.5 md:px-2">
          <span className="min-w-0 flex-1 truncate text-sm text-foreground md:flex-none">
            {name ? `${name}님, 반갑습니다 😀` : ""}
          </span>
          <Button
            variant="outline"
            size="sm"
            className="md:flex-none"
            onClick={handleLogout}
          >
            로그아웃
          </Button>
        </div>
      </div>
    </aside>
  );
}
