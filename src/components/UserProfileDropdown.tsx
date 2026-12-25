"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { User, LogOut, KeyRound } from "lucide-react";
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

  return (
    <div className="user-profile" style={{ position: "relative" }} ref={dropdownRef}>
      <div 
        style={{ display: 'flex', alignItems: 'center', gap: '1rem', cursor: 'pointer', padding: '0.5rem', borderRadius: '8px', transition: 'background-color 0.2s' }}
        onClick={() => setIsOpen(!isOpen)}
        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f1f5f9'}
        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
      >
        <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: '#e0f2fe', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--primary-dark)', fontWeight: 'bold', fontSize: '1.1rem', overflow: 'hidden', position: 'relative' }}>
          {avatarUrl ? (
            <Image src={avatarUrl} alt="Avatar" fill style={{ objectFit: 'cover' }} />
          ) : (
            session ? (session.user?.name?.substring(0, 2).toUpperCase() || 'AD') : '??'
          )}
        </div>
        <div style={{ textAlign: 'left', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <div className="user-profile-text">
            <div style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--text-primary)' }}>{session?.user?.name || 'Visiteur'}</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{session ? companyName : dict.topbar.notConnected}</div>
          </div>
          <span style={{ fontSize: '0.7rem', color: '#64748b', transition: 'transform 0.2s', transform: isOpen ? 'rotate(180deg)' : 'none' }}>▼</span>
        </div>
      </div>

      {isOpen && session && (
        <div style={{
          position: 'absolute',
          top: '100%',
          right: 0,
          marginTop: '0.5rem',
          width: '240px',
          backgroundColor: 'white',
          borderRadius: '12px',
          boxShadow: '0 10px 25px rgba(0,0,0,0.1)',
          border: '1px solid var(--border-color)',
          zIndex: 1000,
          overflow: 'hidden'
        }}>
          <div style={{ padding: '1rem', borderBottom: '1px solid var(--border-color)', backgroundColor: '#f8fafc' }}>
            <div style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--text-primary)' }}>{session?.user?.name}</div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{session?.user?.email}</div>
          </div>
          
          <div style={{ padding: '0.5rem' }}>
            <Link 
              href="/settings/profile" 
              onClick={() => setIsOpen(false)}
              style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.75rem 1rem', textDecoration: 'none', color: 'var(--text-primary)', fontSize: '0.9rem', borderRadius: '6px', transition: 'background-color 0.2s' }}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f1f5f9'}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
            >
              <User size={16} style={{ color: '#64748b' }} />
              Mon Profil
            </Link>
            
            <Link 
              href="/settings/profile#password" 
              onClick={() => setIsOpen(false)}
              style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.75rem 1rem', textDecoration: 'none', color: 'var(--text-primary)', fontSize: '0.9rem', borderRadius: '6px', transition: 'background-color 0.2s' }}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f1f5f9'}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
            >
              <KeyRound size={16} style={{ color: '#64748b' }} />
              Sécurité et mot de passe
            </Link>

            <div style={{ margin: '0.5rem 0', height: '1px', backgroundColor: 'var(--border-color)' }}></div>
            
            <button 
              onClick={() => signOut()}
              style={{ width: '100%', display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.75rem 1rem', background: 'none', border: 'none', color: '#dc2626', fontSize: '0.9rem', borderRadius: '6px', cursor: 'pointer', transition: 'background-color 0.2s' }}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#fee2e2'}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
            >
              <LogOut size={16} />
              Se déconnecter
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
