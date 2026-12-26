"use client";

import { User, LogOut, KeyRound, ChevronDown } from "lucide-react";
import { cn } from "@/lib/cn";
import { signOut } from "next-auth/react";
import Image from "next/image";
import type { Session } from "next-auth";
import type { Dictionary } from "@/lib/i18n/getDictionary";
import { DropdownMenu, DropdownMenuGroup, DropdownMenuHeader, DropdownMenuItem, DropdownMenuSeparator } from "@/components/ui";

interface UserProfileDropdownProps {
  session: Session | null;
  companyName: string;
  dict: Dictionary;
  avatarUrl?: string | null;
}

export default function UserProfileDropdown({ session, companyName, dict, avatarUrl }: UserProfileDropdownProps) {
  return (
    <DropdownMenu
      triggerClassName="flex items-center gap-1.5 rounded-lg p-1 hover:bg-slate-100 md:gap-4 md:p-2"
      trigger={open => (
        <>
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
            <ChevronDown size={16} className={cn("text-muted transition-transform duration-200", open && "rotate-180")} />
          </div>
        </>
      )}
    >
      {session && (
        <>
          <DropdownMenuHeader>
            <div className="text-[0.9rem] font-semibold text-ink">{session.user?.name}</div>
            <div className="truncate text-[0.8rem] text-muted">{session.user?.email}</div>
          </DropdownMenuHeader>
          <DropdownMenuGroup>
            <DropdownMenuItem href="/settings/profile">
              <User size={16} />
              Mon Profil
            </DropdownMenuItem>
            <DropdownMenuItem href="/settings/profile#password">
              <KeyRound size={16} />
              Sécurité et mot de passe
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem tone="danger" onClick={() => signOut()}>
              <LogOut size={16} />
              Se déconnecter
            </DropdownMenuItem>
          </DropdownMenuGroup>
        </>
      )}
    </DropdownMenu>
  );
}
