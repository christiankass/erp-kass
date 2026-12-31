"use client"

import { Printer } from "lucide-react"
import { Button, type ButtonVariant } from "@/components/ui"

export default function PrintButton({ variant = "primary" }: { variant?: ButtonVariant }) {
  return (
    <Button variant={variant} onClick={() => window.print()} className="print:hidden">
      <Printer size={16} /> Imprimer / PDF
    </Button>
  )
}
