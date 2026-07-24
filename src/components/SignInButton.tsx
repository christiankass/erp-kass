"use client"

import { signIn } from "next-auth/react"

export default function SignInButton() {
  return (
    <button 
      onClick={() => signIn(undefined, { callbackUrl: '/' })}
      className="btn btn-primary" 
      style={{ fontSize: '0.8rem', padding: '0.3rem 0.6rem', marginLeft: '1rem' }}
    >
      Se connecter
    </button>
  )
}
