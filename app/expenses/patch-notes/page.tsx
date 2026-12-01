import { PATCH_NOTES, type PatchNote } from "@/lib/patch-notes";
import { cn } from "@/lib/utils";

type ChangeType = PatchNote["changes"][number]["type"];

const SECTIONS: {
  type: ChangeType;
  label: string;
  /** 영역 제목 배지 */
  badge: string;
  /** 왼쪽 강조 선과 점 */
  accent: string;
}[] = [
  {
    type: "new",
    label: "신규",
    badge: "bg-primary/15 text-primary",
    accent: "bg-primary",
  },
  {
    type: "improved",
    label: "개선",
    badge: "bg-amber-500/15 text-amber-600 dark:text-amber-400",
    accent: "bg-amber-500",
  },
  {
    type: "fixed",
    label: "수정",
    badge: "bg-destructive/10 text-destructive",
    accent: "bg-destructive",
  },
];

export default function PatchNotesPage() {
  return (
    <div className="mx-auto flex w-full max-w-[1000px] flex-1 flex-col gap-8 px-5 py-8 md:px-10 md:py-10">
      <div>
        <div className="font-mono text-xs text-muted-foreground">
          PATCH NOTES
        </div>
        <h2 className="mt-1 text-2xl font-bold">패치노트</h2>
      </div>

      <div className="flex flex-col gap-5">
        {PATCH_NOTES.map((note, i) => (
          <section
            key={note.version}
            className="overflow-hidden rounded-xl border border-border bg-card"
          >
            <header className="flex items-center gap-3 border-b border-border bg-muted px-6 py-4">
              <h3 className="font-mono text-lg font-bold">v{note.version}</h3>
              {i === 0 && (
                <span className="rounded-sm bg-primary px-1.5 py-0.5 text-[10px] font-bold text-primary-foreground">
                  최신
                </span>
              )}
              <span className="ml-auto text-sm text-muted-foreground">
                {note.date}
              </span>
            </header>
            <div className="flex flex-col divide-y divide-border">
              {SECTIONS.map(({ type, label, badge, accent }) => {
                const items = note.changes.filter((c) => c.type === type);
                if (items.length === 0) return null;
                return (
                  <div
                    key={type}
                    className="grid gap-3 px-6 py-5 sm:grid-cols-[96px_1fr] sm:gap-6"
                  >
                    <div className="flex items-start gap-2">
                      <span
                        className={cn(
                          "rounded-sm px-2 py-1 text-xs font-bold",
                          badge,
                        )}
                      >
                        {label}
                      </span>
                      <span className="pt-1 font-mono text-xs text-muted-foreground">
                        {items.length}
                      </span>
                    </div>
                    <ul className="flex flex-col gap-2.5">
                      {items.map((c) => (
                        <li
                          key={c.text}
                          className="flex items-start gap-3 text-sm"
                        >
                          <span
                            className={cn(
                              "mt-[9px] size-1.5 shrink-0 rounded-full",
                              accent,
                            )}
                          />
                          <span className="leading-relaxed">{c.text}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
