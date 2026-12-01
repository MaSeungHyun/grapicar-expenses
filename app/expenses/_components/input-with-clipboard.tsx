import { Input } from "@/components/ui/input";
import { Copy } from "lucide-react";
import React, { ComponentProps, useEffect, useState } from "react";
import { toast } from "sonner";

type InputWithClipboardProps = ComponentProps<"input">;

export default function InputWithClipboard(props: InputWithClipboardProps) {
  const { value, onChange } = props;

  const [inputValue, setInputValue] = useState(value);

  const handleChangeValue = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInputValue(e.target.value);
    onChange?.(e);
  };

  const handleCopyValue = () => {
    navigator.clipboard
      .writeText(String(inputValue))
      .then(() => {
        console.log("복사되었습니다.");
        toast.success("복사되었습니다.");
      })
      .catch(() => {
        toast.error("복사에 실패했습니다.");
      });
  };

  useEffect(() => {
    setInputValue(value);
  }, [value]);

  return (
    <div className="flex items-center justify-center relative">
      <Input
        className="h-12 w-full rounded-sm border border-input bg-card px-4 pr-12 text-[15px] font-medium"
        value={inputValue}
        onChange={handleChangeValue}
      />

      <button
        type="button"
        aria-label="복사"
        className="absolute right-2 cursor-pointer rounded-sm p-2 text-muted-foreground hover:bg-accent hover:text-foreground"
        onClick={handleCopyValue}
      >
        <Copy className="h-4 w-4" />
      </button>
    </div>
  );
}
