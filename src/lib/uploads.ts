import path from "path"
import { promises as fs } from "fs"

// Dossier privé (hors de /public) : ces fichiers ne sont servis qu'après contrôle d'accès.
// Configurable via UPLOAD_DIR (ex : volume Docker).
export const PRIVATE_UPLOAD_DIR = process.env.UPLOAD_DIR || path.join(/*turbopackIgnore: true*/ process.cwd(), "storage", "uploads")

// Nettoie un nom de fichier envoyé par le navigateur : on garde uniquement le nom
// (pas de "../") et des caractères sûrs, pour ne jamais écrire hors du dossier d'upload.
export function safeUploadName(name: string) {
  const base = path.basename(name || "fichier").replace(/[^a-zA-Z0-9._-]/g, "_").replace(/^\.+/, "")
  return base.slice(-100) || "fichier"
}

const PRESCRIPTION_TYPES: Record<string, string> = {
  ".pdf": "application/pdf",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
}

export function prescriptionContentType(fileName: string) {
  return PRESCRIPTION_TYPES[path.extname(fileName).toLowerCase()]
}

// Enregistre une ordonnance (PDF ou image, 10 Mo max) dans le dossier privé.
// Retourne la valeur à stocker dans Prescription.fileUrl.
export async function savePrescriptionFile(file: File) {
  const name = `${Date.now()}-${safeUploadName(file.name)}`
  if (!prescriptionContentType(name)) {
    throw new Error("Format non supporté (PDF, PNG, JPEG ou WebP).")
  }
  if (file.size > 10 * 1024 * 1024) {
    throw new Error("Le fichier ne doit pas dépasser 10 Mo.")
  }
  const dir = path.join(/*turbopackIgnore: true*/ PRIVATE_UPLOAD_DIR, "prescriptions")
  await fs.mkdir(/*turbopackIgnore: true*/ dir, { recursive: true })
  await fs.writeFile(/*turbopackIgnore: true*/ path.join(dir, name), Buffer.from(await file.arrayBuffer()))
  return `prescriptions/${name}`
}

// Lit une ordonnance enregistrée, y compris les anciennes déposées dans public/uploads.
export async function readPrescriptionFile(fileUrl: string) {
  const name = safeUploadName(fileUrl)
  const candidates = [
    path.join(/*turbopackIgnore: true*/ PRIVATE_UPLOAD_DIR, "prescriptions", name),
    path.join(/*turbopackIgnore: true*/ process.cwd(), "public", "uploads", "prescriptions", name),
  ]
  for (const candidate of candidates) {
    try {
      return { name, data: await fs.readFile(/*turbopackIgnore: true*/ candidate) }
    } catch {
      // essaie l'emplacement suivant
    }
  }
  return null
}
