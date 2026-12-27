"use client"

import { useEffect, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import toast from "react-hot-toast"
import { ImageUp, Trash2 } from "lucide-react"
import { removeCompanyLogo, uploadCompanyLogo } from "@/app/settings-actions"
import { Button, ConfirmDialog } from "@/components/ui"

const MAX_BYTES = 2 * 1024 * 1024
const ACCEPTED = ["image/png", "image/jpeg", "image/webp"]

/**
 * Logo de l'entreprise : aperçu, envoi, remplacement et retrait.
 * Le logo apparaît en tête de ses factures, devis, bulletins de paie et tickets de caisse.
 */
export function CompanyLogoForm({ logoUrl, companyName }: { logoUrl: string | null; companyName: string }) {
  const router = useRouter()
  const inputRef = useRef<HTMLInputElement>(null)
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [confirmRemove, setConfirmRemove] = useState(false)

  // Aperçu local de l'image choisie : libéré quand on en change ou quand on quitte la page
  useEffect(() => () => {
    if (preview) URL.revokeObjectURL(preview)
  }, [preview])

  function select(f: File | null) {
    setFile(f)
    setPreview(f ? URL.createObjectURL(f) : null)
  }

  function choose(f: File | undefined) {
    if (!f) return
    if (!ACCEPTED.includes(f.type)) {
      toast.error("Format non supporté : choisissez une image PNG, JPEG ou WebP.")
    } else if (f.size > MAX_BYTES) {
      toast.error("Le logo ne doit pas dépasser 2 Mo.")
    } else {
      select(f)
      return
    }
    if (inputRef.current) inputRef.current.value = ""
  }

  function cancel() {
    select(null)
    if (inputRef.current) inputRef.current.value = ""
  }

  async function save() {
    if (!file) return
    setBusy(true)
    const formData = new FormData()
    formData.append("logo", file)
    const res = await uploadCompanyLogo(formData)
    setBusy(false)
    if ("error" in res) {
      toast.error(res.error)
      return
    }
    toast.success(logoUrl ? "Logo remplacé." : "Logo enregistré.")
    cancel()
    router.refresh()
  }

  async function remove() {
    setBusy(true)
    const res = await removeCompanyLogo()
    setBusy(false)
    setConfirmRemove(false)
    if ("error" in res) {
      toast.error(res.error)
      return
    }
    toast.success("Logo retiré. Vos documents affichent maintenant le nom de l'entreprise.")
    router.refresh()
  }

  const shown = preview ?? logoUrl

  return (
    <div className="grid grid-cols-1 items-start gap-6 md:grid-cols-[280px_minmax(0,1fr)]">
      {/* Aperçu tel qu'il apparaîtra en tête des documents */}
      <div className="flex h-36 items-center justify-center rounded-control border border-dashed border-line bg-white p-4">
        {shown ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={shown} alt={`Logo de ${companyName}`} className="max-h-full max-w-full object-contain" />
        ) : (
          <div className="text-center">
            <div className="text-xl font-semibold tracking-tight break-words text-ink">{companyName}</div>
            <div className="mt-1 text-[0.8rem] text-muted">Aucun logo : le nom s&apos;affiche sur les documents</div>
          </div>
        )}
      </div>

      <div className="flex flex-col gap-4">
        <p className="text-[0.9rem] text-muted">
          Votre logo apparaît en tête de vos factures, devis, bulletins de paie et tickets de caisse, à l&apos;écran
          comme à l&apos;impression. Il n&apos;est visible que par votre entreprise. PNG, JPEG ou WebP, 2 Mo au plus ;
          un fond transparent ou blanc rend mieux à l&apos;impression.
        </p>

        <input
          ref={inputRef}
          id="company-logo"
          type="file"
          accept={ACCEPTED.join(",")}
          className="sr-only"
          onChange={e => choose(e.target.files?.[0])}
        />

        {file ? (
          <div className="flex flex-col gap-3">
            <p className="truncate text-[0.9rem] text-ink">
              Nouvelle image : <span className="font-semibold">{file.name}</span>
            </p>
            <div className="flex flex-wrap gap-3">
              <Button onClick={save} disabled={busy}>{busy ? "Enregistrement…" : "Enregistrer le logo"}</Button>
              <Button variant="outline" onClick={cancel} disabled={busy}>Annuler</Button>
            </div>
          </div>
        ) : (
          <div className="flex flex-wrap gap-3">
            <Button variant={logoUrl ? "outline" : "primary"} onClick={() => inputRef.current?.click()} disabled={busy}>
              <ImageUp size={18} /> {logoUrl ? "Remplacer le logo" : "Choisir un logo"}
            </Button>
            {logoUrl && (
              <Button variant="danger-soft" onClick={() => setConfirmRemove(true)} disabled={busy}>
                <Trash2 size={18} /> Retirer le logo
              </Button>
            )}
          </div>
        )}
      </div>

      <ConfirmDialog
        open={confirmRemove}
        onClose={() => setConfirmRemove(false)}
        onConfirm={remove}
        title="Retirer le logo ?"
        confirmLabel="Retirer le logo"
        busy={busy}
      >
        Vos documents afficheront le nom de l&apos;entreprise à la place du logo. Vous pourrez en envoyer un autre à tout moment.
      </ConfirmDialog>
    </div>
  )
}
