"use client";

import { BuilderComponent } from "@builder.io/react";
import { usePathname } from "next/navigation";
import "@/builder-registry";

export default function BuilderPage() {
  const pathname = usePathname() || "/";
  return <BuilderComponent model="page" url={pathname} />;
}
