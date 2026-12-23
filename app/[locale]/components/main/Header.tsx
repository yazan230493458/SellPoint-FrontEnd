"use client";

import React, { Suspense } from "react";
import Slogan from "../ui/Slogan";
import Navbar from "../ui/Navbar";
import MobileNav from "../ui/MobileNav";
import ThemeToggle from "../ui/ThemeToggle";
import LanguageSwitcher from "../ui/LanguageSwitcher";
import CreateMenuButton from "./CreateMenuButton";
import { useAsideStore } from "@/store/aside.store";
import { cn } from "cn";
import { createBorder } from "@/lib/border";
import { circle } from "@/lib/circle";

type HeaderProps = {
 className?: string;
 inHome?: boolean;
};

const Header = ({ inHome = false }: HeaderProps) => {
 const { isOpen } = useAsideStore();

 return createBorder(
 <header
 className={cn(
 "fixed top-5 z-50 flex h-20 min-w-0 items-center gap-2.5 overflow-visible bg-canvas/92 px-3 text-ink backdrop-blur-md transition-[inset,background-color] duration-200 sm:gap-3 sm:px-4",
 inHome
 ? isOpen
 ? "inset-e-3 inset-s-3 md:inset-s-74"
 : "inset-e-3 inset-s-3 md:inset-s-30"
 : "inset-x-3 md:inset-x-5",
 )}
 >
 <div className="pointer-events-none absolute inset-0 overflow-hidden">
 {circle(40, 20, 70)}
 </div>
 <Slogan className="relative z-10 h-full shrink-0" text />

 <div className="relative z-10 hidden h-full min-w-0 flex-1 items-center lg:flex">
 <Suspense fallback={null}>
 <Navbar />
 </Suspense>
 </div>

 <div className="relative z-10 ms-auto flex shrink-0 items-center gap-1 border-s border-line-accent ps-2 sm:gap-1.5 sm:ps-3">
 <CreateMenuButton variant="header" />
 <LanguageSwitcher className="hidden sm:block" compact />
 <ThemeToggle />
 <Suspense fallback={null}>
 <MobileNav />
 </Suspense>
 </div>
 </header>,
 );
};

export default Header;
