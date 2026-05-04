"use client";

import Image from "next/image";

import { SidebarTrigger } from "@/components/ui/sidebar";

export function TopBar() {
  return (
    <header className="flex h-14 min-w-0 shrink-0 items-center gap-2 border-b border-border bg-card px-3 md:gap-3 md:px-4">
      <SidebarTrigger className="-ml-1 shrink-0" />
      <div className="flex min-w-0 flex-1 justify-center pe-8 md:pe-10">
        <Image
          src="/logo.svg"
          alt="WeWork"
          width={201}
          height={40}
          priority
          className="h-auto max-h-9 w-auto max-w-[min(100vw-6rem,201px)]"
        />
      </div>
    </header>
  );
}
