"use client";

import InputWithClipboard from "./input-with-clipboard";

type ContentItemProps = {
  title: string;
  value: string;
};
export default function ContentItem({ title, value }: ContentItemProps) {
  return (
    <div className="flex flex-col gap-2.5">
      <h1 className="text-xs font-bold tracking-wide text-muted-foreground">{title}</h1>
      <InputWithClipboard value={value} />
    </div>
  );
}
