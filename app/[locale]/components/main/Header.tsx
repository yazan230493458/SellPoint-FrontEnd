"use client";

import React from "react";
import Slogan from "../ui/Slogan";
import Navbar from "../ui/Navbar";
import MobileNav from "../ui/MobileNav";
import ThemeToggle from "../ui/ThemeToggle";
import LanguageSwitcher from "../ui/LanguageSwitcher";
import CreateMenuButton from "./CreateMenuButton";
import { useAsideStore } from "@/store/aside.store";
import { cn } from "cn";

type HeaderProps = {
  className?: string;
  inHome?: boolean;
};

const Header = ({ inHome = false }: HeaderProps) => {
  const { isOpen } = useAsideStore();

  return (
    <header
      className={cn(
        "fixed top-4 z-50 duration-300 transition-all flex h-20 min-w-0 items-center gap-2.5 rounded-2xl border border-zinc-200 bg-zinc-100/95 px-3 text-zinc-900 backdrop-blur-md dark:border-zinc-700/30 dark:bg-zinc-800/95 dark:text-zinc-100 sm:gap-3 sm:px-4",
        inHome
          ? isOpen
            ? "inset-e-3 inset-s-3 md:inset-s-74"
            : "inset-e-3 inset-s-3 md:inset-s-30"
          : "inset-x-3 md:inset-x-5",
      )}
    >
      <Slogan className="h-full shrink-0" text />

      <div className="hidden h-full min-w-0 flex-1 items-center lg:flex">
        <Navbar />
      </div>

      <div className="ms-auto flex shrink-0 items-center gap-1 border-s border-zinc-200/80 ps-2 dark:border-zinc-700/40 sm:gap-1.5 sm:ps-3">
        <CreateMenuButton variant="header" />
        <LanguageSwitcher className="hidden sm:block" compact />
        <ThemeToggle />
        <MobileNav />
      </div>
    </header>
  );
};

export default Header;
