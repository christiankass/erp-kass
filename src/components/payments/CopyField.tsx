"use client"

import { Check, Copy } from "lucide-react"
import { useState } from "react"
import toast from "react-hot-toast"
import { IconButton, Input } from "@/components/ui"

/** Champ en lecture seule avec un bouton « Copier » */
export function CopyField({ id, value }: { id?: string; value: string }) {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value)
      setCopied(true)
      toast.success("Copié")
      setTimeout(() => setCopied(false), 2000)
    } catch {
      toast.error("Copie impossible : sélectionnez le texte")
    }
  }
  return (
    <div className="flex min-w-0 items-center gap-2">
      <Input id={id} value={value} readOnly className="font-mono text-sm md:text-xs" onFocus={e => e.currentTarget.select()} />
      <IconButton type="button" label={copied ? "Copié" : "Copier"} onClick={copy}>
        {copied ? <Check size={18} /> : <Copy size={18} />}
      </IconButton>
    </div>
  )
}
