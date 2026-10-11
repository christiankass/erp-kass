import { NextResponse } from "next/server"
import { prisma } from "@/lib/db"
import { getSessionCompanyId } from "@/lib/session"
import { prescriptionContentType, readPrescriptionFile } from "@/lib/uploads"

// Sert une ordonnance uniquement à un utilisateur de l'entreprise qui la possède
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const companyId = await getSessionCompanyId()
  if (!companyId) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 })
  }

  const { id } = await params
  const prescription = await prisma.prescription.findFirst({ where: { id, companyId } })
  if (!prescription?.fileUrl) {
    return NextResponse.json({ error: "Fichier introuvable" }, { status: 404 })
  }

  const file = await readPrescriptionFile(prescription.fileUrl)
  if (!file) {
    return NextResponse.json({ error: "Fichier introuvable" }, { status: 404 })
  }

  return new NextResponse(new Uint8Array(file.data), {
    headers: {
      "Content-Type": prescriptionContentType(file.name) || "application/octet-stream",
      "Content-Disposition": `inline; filename="${file.name}"`,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  })
}
