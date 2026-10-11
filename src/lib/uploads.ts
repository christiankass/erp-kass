import path from "path"

// Nettoie un nom de fichier envoyé par le navigateur : on garde uniquement le nom
// (pas de "../") et des caractères sûrs, pour ne jamais écrire hors du dossier d'upload.
export function safeUploadName(name: string) {
  const base = path.basename(name || "fichier").replace(/[^a-zA-Z0-9._-]/g, "_").replace(/^\.+/, "")
  return base.slice(-100) || "fichier"
}
