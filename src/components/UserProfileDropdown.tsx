"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { User, LogOut, KeyRound, ChevronDown } from "lucide-react";
import { cn } from "@/lib/cn";
import { signOut } from "next-auth/react";
import Image from "next/image";
import type { Session } from "next-auth";
import type { Dictionary } from "@/lib/i18n/getDictionary";

interface UserProfileDropdownProps {
  session: Session | null;
  companyName: string;
  dict: Dictionary;
  avatarUrl?: string | null;
}

export default function UserProfileDropdown({ session, companyName, dict, avatarUrl }: UserProfileDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const menuItem = "flex w-full cursor-pointer items-center gap-3 rounded-md px-4 py-3 text-left text-[0.9rem] no-underline transition-colors duration-200";

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        type="button"
        className="flex cursor-pointer items-center gap-1.5 rounded-lg p-1 md:gap-4 md:p-2 transition-colors duration-200 hover:bg-slate-100"
        onClick={() => setIsOpen(!isOpen)}
        aria-haspopup="menu"
        aria-expanded={isOpen}
      >
        <div className="relative flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-primary-light text-[1.1rem] font-bold text-primary-dark">
          {avatarUrl ? (
            <Image src={avatarUrl} alt="Avatar" fill className="object-cover" />
          ) : (
            session ? (session.user?.name?.substring(0, 2).toUpperCase() || 'AD') : '??'
          )}
        </div>
        <div className="flex items-center gap-2 text-left">
          <div className="hidden md:block">
            <div className="text-[0.9rem] font-semibold text-ink">{session?.user?.name || 'Visiteur'}</div>
            <div className="text-xs text-muted">{session ? companyName : dict.topbar.notConnected}</div>
          </div>
          <ChevronDown size={16} className={cn("text-muted transition-transform duration-200", isOpen && "rotate-180")} />
        </div>
      </button>

      {isOpen && session && (
        <div role="menu" className="absolute top-full right-0 z-[1000] mt-2 w-60 overflow-hidden rounded-xl border border-line bg-white shadow-popover">
          <div className="border-b border-line bg-slate-50 p-4">
            <div className="text-[0.9rem] font-semibold text-ink">{session?.user?.name}</div>
            <div className="truncate text-[0.8rem] text-muted">{session?.user?.email}</div>
          </div>

          <div className="p-2">
            <Link href="/settings/profile" role="menuitem" onClick={() => setIsOpen(false)} className={cn(menuItem, "text-ink hover:bg-slate-100")}>
              <User size={16} className="text-muted" />
              Mon Profil
            </Link>

            <Link href="/settings/profile#password" role="menuitem" onClick={() => setIsOpen(false)} className={cn(menuItem, "text-ink hover:bg-slate-100")}>
              <KeyRound size={16} className="text-muted" />
              Sécurité et mot de passe
            </Link>

            <div className="my-2 h-px bg-line"></div>

            <button type="button" role="menuitem" onClick={() => signOut()} className={cn(menuItem, "text-red-600 hover:bg-red-100")}>
              <LogOut size={16} />
              Se déconnecter
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
