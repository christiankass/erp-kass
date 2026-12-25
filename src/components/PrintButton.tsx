"use client"

import { Printer } from "lucide-react"
import { Button } from "@/components/ui"

export default function PrintButton() {
  return (
    <Button onClick={() => window.print()} className="print:hidden">
      <Printer size={16} /> Imprimer / PDF
    </Button>
  )
}
