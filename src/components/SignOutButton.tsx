"use client"

import { signOut } from "next-auth/react"

export default function SignOutButton() {
  return (
    <button 
      onClick={() => signOut({ callbackUrl: '/login' })}
      className="btn" 
      style={{ fontSize: '0.8rem', padding: '0.3rem 0.6rem', marginLeft: '1rem', background: '#fee2e2', color: '#b91c1c' }}
    >
      Se déconnecter
    </button>
  )
}
