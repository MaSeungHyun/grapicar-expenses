"use client";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import userStore from "@/store/user";
import { useRouter } from "next/navigation";
import { useState } from "react";
import Image from "next/image";
import logo from "@/public/logo_grapicar@2x.png";
import ThemeToggle from "@/components/theme-toggle";

export default function User() {
  const router = useRouter();
  const { name, setName } = userStore();

  const [save, setSave] = useState(false);
  const [error, setError] = useState(false);

  const handleChangeName = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setError(false);
    setName(value);
  };

  const isEmptyName = () => {
    return !name || name.trim() === "";
  };

  const saveUserCookie = () => {
    if (save && name) {
      document.cookie = `user=${encodeURIComponent(name)}; path=/; max-age=${60 * 60 * 24 * 30}`;
    }
  };

  const handleChangeSave = (checked: boolean) => {
    const willSave = Boolean(checked);
    setSave(willSave);
  };

  const handleSubmit = () => {
    if (isEmptyName()) {
      setError(true);
      return;
    }
    saveUserCookie();
    router.push("/expenses");
  };

  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-7 px-6">
      <div className="flex flex-col items-center gap-3.5 text-center">
        <h1>
          <Image
            src={logo}
            alt="GRAPICAR 경비"
            priority
            className="h-16 w-auto invert dark:invert-0"
          />
        </h1>
        
      </div>

      <div className="flex flex-col gap-5 rounded-2xl  p-7">
        <div className="flex flex-col gap-2">
          <Label htmlFor="name" className="text-[13px] font-bold">
            사원명
          </Label>
          <Input
            id="name"
            className="h-12 rounded-sm px-4 text-[15px] font-medium placeholder:text-red-500"
            autoFocus
            value={name}
            onChange={handleChangeName}
            onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
            aria-invalid={error}
            placeholder={error ? "사원명을 입력해주세요" : undefined}
          />
        </div>
        <div className="flex items-center gap-2.5">
          <Checkbox
            id="save"
            checked={save}
            onCheckedChange={handleChangeSave}
          />
          <Label htmlFor="save" className="text-sm text-muted-foreground">
            사용자 기억하기
          </Label>
        </div>
        <Button className="h-10 w-full rounded-sm font-bold" onClick={handleSubmit}>
          시작하기
        </Button>
      </div>
      <div className="flex justify-center">
        <ThemeToggle />
      </div>
    </div>
  );
}
