"use client"

import { signOut } from "next-auth/react"
import { Button } from "@/components/ui"

export default function SignOutButton() {
  return (
    <Button variant="danger-soft" size="sm" onClick={() => signOut({ callbackUrl: '/login' })}>
      Se déconnecter
    </Button>
  )
}
