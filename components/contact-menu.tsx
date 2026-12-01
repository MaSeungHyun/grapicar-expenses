"use client";

import { Copy, Mail, MailPlus } from "lucide-react";
import { Popover } from "radix-ui";
import { toast } from "sonner";
import { navItemClass } from "@/lib/nav-item";
import { cn } from "@/lib/utils";

const CONTACT_EMAIL = "seunghyun.ma@grapicar.com";
const MAILTO = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent("[GRAPICAR 경비] 문의 / 이슈 보고")}`;

/** 사이드바 메뉴 행 형태의 문의하기 (이메일 주소 안내) */
export default function ContactMenu({ className }: { className?: string }) {
  const copy = () => {
    navigator.clipboard
      .writeText(CONTACT_EMAIL)
      .then(() => toast.success("이메일 주소가 복사되었습니다."))
      .catch(() => toast.error("복사에 실패했습니다."));
  };

  return (
    <Popover.Root>
      <Popover.Trigger asChild>
        <button
          type="button"
          className={navItemClass(false, cn("cursor-pointer", className))}
        >
          <Mail className="size-4" />
          <span className="flex-1 text-left">문의하기</span>
        </button>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          align="start"
          side="top"
          sideOffset={8}
          className="z-50 w-64 rounded-md border border-border bg-popover p-3 text-popover-foreground shadow-md"
        >
          <p className="text-xs font-bold text-muted-foreground">
            문의 · 이슈 보고
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            아래 이메일로 문의나 불편한 점을 보내 주세요.
          </p>
          <div className="mt-2 flex items-center gap-1 rounded-sm border border-input bg-card py-1 pr-1 pl-2.5">
            <span className="min-w-0 flex-1 truncate text-xs select-all">
              {CONTACT_EMAIL}
            </span>
            <button
              type="button"
              onClick={copy}
              aria-label="이메일 주소 복사"
              title="복사"
              className="flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-sm text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
            >
              <Copy className="size-3.5" />
            </button>
          </div>
          <a
            href={MAILTO}
            className="mt-2 flex h-8 items-center justify-center gap-1.5 rounded-sm bg-brand text-xs font-bold text-brand-foreground transition-opacity hover:opacity-90"
          >
            <MailPlus className="size-3.5" />
            메일 앱으로 열기
          </a>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
