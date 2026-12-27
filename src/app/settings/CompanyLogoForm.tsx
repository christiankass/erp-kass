"use client"

import { useEffect, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import toast from "react-hot-toast"
import { ImageUp, Trash2 } from "lucide-react"
import { removeCompanyLogo, removeCompanyStamp, uploadCompanyLogo, uploadCompanyStamp } from "@/app/settings-actions"
import { Button, ConfirmDialog } from "@/components/ui"

const MAX_BYTES = 2 * 1024 * 1024
const ACCEPTED = ["image/png", "image/jpeg", "image/webp"]

/** Textes propres à chaque image de l'entreprise : le logo (en tête des documents) et le cachet (bas de la proforma). */
const KINDS = {
  logo: {
    field: "logo", upload: uploadCompanyLogo, remove: removeCompanyLogo,
    the: "le logo", a: "un logo", name: "Logo",
    tooBig: "Le logo ne doit pas dépasser 2 Mo.",
    saved: "Logo enregistré.", replaced: "Logo remplacé.",
    removed: "Logo retiré. Vos documents affichent maintenant le nom de l'entreprise.",
    empty: "Aucun logo : le nom s'affiche sur les documents",
    help: "Votre logo apparaît en tête de vos factures, devis, bulletins de paie et tickets de caisse, à l'écran comme à l'impression. Il n'est visible que par votre entreprise. PNG, JPEG ou WebP, 2 Mo au plus ; un fond transparent ou blanc rend mieux à l'impression.",
    removeTitle: "Retirer le logo ?",
    removeText: "Vos documents afficheront le nom de l'entreprise à la place du logo. Vous pourrez en envoyer un autre à tout moment.",
  },
  stamp: {
    field: "stamp", upload: uploadCompanyStamp, remove: removeCompanyStamp,
    the: "le cachet", a: "un cachet", name: "Cachet",
    tooBig: "Le cachet ne doit pas dépasser 2 Mo.",
    saved: "Cachet enregistré.", replaced: "Cachet remplacé.",
    removed: "Cachet retiré de vos factures proforma.",
    empty: "Aucun cachet",
    help: "Le cachet est apposé en bas de vos factures proforma quand la présentation « Bandeau et cachet » est choisie ci-dessous. Scannez-le ou photographiez-le sur un fond blanc, puis recadrez-le au plus près. PNG, JPEG ou WebP, 2 Mo au plus ; un PNG à fond transparent rend le mieux.",
    removeTitle: "Retirer le cachet ?",
    removeText: "Vos factures proforma n'afficheront plus de cachet. Vous pourrez en envoyer un autre à tout moment.",
  },
} as const

/**
 * Image de l'entreprise (logo ou cachet) : aperçu, envoi, remplacement et retrait.
 */
export function CompanyLogoForm({ logoUrl, companyName, kind = "logo" }: { logoUrl: string | null; companyName: string; kind?: keyof typeof KINDS }) {
  const k = KINDS[kind]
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
      toast.error(k.tooBig)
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
    formData.append(k.field, file)
    const res = await k.upload(formData)
    setBusy(false)
    if ("error" in res) {
      toast.error(res.error)
      return
    }
    toast.success(logoUrl ? k.replaced : k.saved)
    cancel()
    router.refresh()
  }

  async function remove() {
    setBusy(true)
    const res = await k.remove()
    setBusy(false)
    setConfirmRemove(false)
    if ("error" in res) {
      toast.error(res.error)
      return
    }
    toast.success(k.removed)
    router.refresh()
  }

  const shown = preview ?? logoUrl

  return (
    <div className="grid grid-cols-1 items-start gap-6 md:grid-cols-[280px_minmax(0,1fr)]">
      {/* Aperçu tel qu'il apparaîtra en tête des documents */}
      <div className="flex h-36 items-center justify-center rounded-control border border-dashed border-line bg-white p-4">
        {shown ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={shown} alt={`${k.name} de ${companyName}`} className="max-h-full max-w-full object-contain" />
        ) : (
          <div className="text-center">
            {kind === "logo" && <div className="text-xl font-semibold tracking-tight break-words text-ink">{companyName}</div>}
            <div className="mt-1 text-[0.8rem] text-muted">{k.empty}</div>
          </div>
        )}
      </div>

      <div className="flex flex-col gap-4">
        <p className="text-[0.9rem] text-muted">{k.help}</p>

        <input
          ref={inputRef}
          id={`company-${kind}`}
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
              <Button onClick={save} disabled={busy}>{busy ? "Enregistrement…" : `Enregistrer ${k.the}`}</Button>
              <Button variant="outline" onClick={cancel} disabled={busy}>Annuler</Button>
            </div>
          </div>
        ) : (
          <div className="flex flex-wrap gap-3">
            <Button variant={logoUrl ? "outline" : "primary"} onClick={() => inputRef.current?.click()} disabled={busy}>
              <ImageUp size={18} /> {logoUrl ? `Remplacer ${k.the}` : `Choisir ${k.a}`}
            </Button>
            {logoUrl && (
              <Button variant="danger-soft" onClick={() => setConfirmRemove(true)} disabled={busy}>
                <Trash2 size={18} /> Retirer {k.the}
              </Button>
            )}
          </div>
        )}
      </div>

      <ConfirmDialog
        open={confirmRemove}
        onClose={() => setConfirmRemove(false)}
        onConfirm={remove}
        title={k.removeTitle}
        confirmLabel={`Retirer ${k.the}`}
        busy={busy}
      >
        {k.removeText}
      </ConfirmDialog>
    </div>
  )
}
