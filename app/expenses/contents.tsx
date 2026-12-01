"use client";

import React from "react";
import ContentItem from "./_components/content-item";
import userStore from "@/store/user";
import ExpenseTable from "./_components/table";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";

export default function Contents() {
  const router = useRouter();
  const date = new Date();
  const year = date.getFullYear();
  const month = date.getMonth() + 1;
  const day = date.getDate();

  const name = userStore((state) => state.name);
  const titleValue = `[경비] ${name}-${year}-${month.toString().padStart(2, "0")}-${day.toString().padStart(2, "0")}`;

  const handleCreateReceipt = () => {
    router.push("/billing");
  };

  return (
    <div className="mx-auto flex w-full max-w-[1000px] flex-1 flex-col gap-7 px-5 py-8 md:px-10 md:py-10">
      <ContentItem title="제목" value={titleValue} />
      <ExpenseTable />
      <Button
        variant="outline"
        className="h-13 w-full gap-2 border-primary text-base font-bold text-primary hover:bg-primary/10 hover:text-primary border border-brand!"
        onClick={handleCreateReceipt}
      >
        영수증 PDF 만들기 <ArrowRight className="size-4" />
      </Button>
    </div>
  );
}
