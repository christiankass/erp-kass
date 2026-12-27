"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Building2, User, Mail, Lock, ArrowRight, AppWindow, Check, ChevronDown, X } from "lucide-react"
import { signIn } from "next-auth/react"
import { useTranslation } from "@/lib/i18n/I18nProvider"
import { AuthShell } from "@/components/auth/AuthShell"
import { Alert, Button, Input, Label, Select } from "@/components/ui"
import { cn } from "@/lib/cn"

export default function RegisterPage() {
  const router = useRouter()
  const dict = useTranslation()
  const [error, setError] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [selectedModules, setSelectedModules] = useState<string[]>([])
  const [isDropdownOpen, setIsDropdownOpen] = useState(false)

  const AVAILABLE_MODULES = [
    { id: "PHARMACY", label: dict.sidebar.pharmacyApp },
    { id: "RETAIL", label: dict.sidebar.retailApp },
    { id: "INVENTORY", label: dict.sidebar.inventoryApp },
    { id: "SALES", label: dict.sidebar.salesApp },
    { id: "FINANCE", label: dict.sidebar.financeApp },
    { id: "BILLING", label: dict.sidebar.billingApp },
    { id: "HR", label: dict.sidebar.hrApp },
    { id: "OPS", label: dict.sidebar.opsApp },
  ]

  const toggleModule = (id: string) => {
    setSelectedModules(prev => 
      prev.includes(id) ? prev.filter(m => m !== id) : [...prev, id]
    )
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setIsLoading(true)
    setError("")
    
    const formData = new FormData(e.currentTarget)
    const companyName = formData.get("companyName")
    const companyType = formData.get("companyType")
    const rccm = formData.get("rccm")
    const idNat = formData.get("idNat")
    const nif = formData.get("nif")
    const cnss = formData.get("cnss")
    const userName = formData.get("userName")
    const phone = formData.get("phone")
    const email = formData.get("email")
    const password = formData.get("password")

    try {
      const res = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ companyName, companyType, rccm, idNat, nif, cnss, userName, phone, email, password, activeModules: selectedModules }),
      })

      if (res.ok) {
        const signInRes = await signIn("credentials", {
          redirect: false,
          email,
          password
        })

        if (signInRes?.ok) {
          router.push("/")
        } else {
          router.push("/login?registered=true")
        }
      } else {
        const data = await res.json()
        setError(data.message || "Une erreur est survenue.")
      }
    } catch {
      setError("Une erreur est survenue lors de l'inscription.")
    } finally {
      setIsLoading(false)
    }
  }

  // Champs par deux : côte à côte sur grand téléphone et sur PC, empilés sur tablette où chaque colonne est étroite.
  const pair = "grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-1 lg:grid-cols-2"
  const sectionTitle = "border-b border-line pb-2 text-base font-semibold text-primary-dark"

  return (
    <AuthShell
      wide
      title={dict.auth.registerTitle}
      subtitle={dict.auth.registerSubtitle}
      footer={<p>{dict.auth.alreadyHaveAccount} <Link href="/login" className="font-semibold text-primary no-underline">{dict.auth.loginHere}</Link></p>}
    >
      {error && <Alert tone="danger" className="mb-4 text-center">{error}</Alert>}

      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        <div className="grid grid-cols-1 gap-x-8 gap-y-6 md:grid-cols-2">
          <div className="flex flex-col gap-4">
            <h3 className={sectionTitle}>{dict.auth.companyInfo}</h3>

            <div className={pair}>
              <div>
                <Label htmlFor="companyName" className="flex items-center gap-2">
                  <Building2 size={16} /> {dict.auth.companyName}
                </Label>
                <Input id="companyName" type="text" name="companyName" required placeholder={dict.auth.companyNamePlaceholder} />
              </div>

              <div>
                <Label htmlFor="companyType">{dict.auth.companyType}</Label>
                <Select id="companyType" name="companyType" required defaultValue="">
                  <option value="" disabled>{dict.auth.companyTypePlaceholder}</option>
                  <option value="EURL">{dict.auth.typeEURL}</option>
                  <option value="SARL">{dict.auth.typeSARL}</option>
                  <option value="SA">{dict.auth.typeSA}</option>
                  <option value="SAS">{dict.auth.typeSAS}</option>
                  <option value="IND">{dict.auth.typeIND}</option>
                </Select>
              </div>
            </div>

            <div className={pair}>
              <div>
                <Label htmlFor="rccm">{dict.auth.rccm}</Label>
                <Input id="rccm" type="text" name="rccm" placeholder={dict.auth.rccmPlaceholder} />
              </div>
              <div>
                <Label htmlFor="idNat">{dict.auth.idnat}</Label>
                <Input id="idNat" type="text" name="idNat" placeholder={dict.auth.idnatPlaceholder} />
              </div>
            </div>

            <div className={pair}>
              <div>
                <Label htmlFor="nif">{dict.auth.nif}</Label>
                <Input id="nif" type="text" name="nif" placeholder={dict.auth.nifPlaceholder} />
              </div>
              <div>
                <Label htmlFor="cnss">{dict.auth.cnss}</Label>
                <Input id="cnss" type="text" name="cnss" placeholder={dict.auth.cnssPlaceholder} />
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-4">
            <h3 className={sectionTitle}>{dict.auth.adminAccess}</h3>

            <div className={pair}>
              <div>
                <Label htmlFor="userName" className="flex items-center gap-2">
                  <User size={16} /> {dict.auth.adminName}
                </Label>
                <Input id="userName" type="text" name="userName" required placeholder={dict.auth.adminNamePlaceholder} />
              </div>
              <div>
                <Label htmlFor="phone">{dict.auth.phone}</Label>
                <Input id="phone" type="tel" name="phone" required placeholder={dict.auth.phonePlaceholder} />
              </div>
            </div>

            <div className={pair}>
              <div>
                <Label htmlFor="email" className="flex items-center gap-2">
                  <Mail size={16} /> {dict.auth.emailLabel}
                </Label>
                <Input id="email" type="email" name="email" required autoComplete="email" placeholder={dict.auth.emailPlaceholder} />
              </div>

              <div>
                <Label htmlFor="password" className="flex items-center gap-2">
                  <Lock size={16} /> {dict.auth.passwordLabel}
                </Label>
                <Input id="password" type="password" name="password" required autoComplete="new-password" placeholder={dict.auth.passwordPlaceholder} />
              </div>
            </div>

            <div>
              <Label className="flex items-center gap-2">
                <AppWindow size={16} /> {dict.auth.appsLabel}
              </Label>
              <button
                type="button"
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                aria-haspopup="dialog"
                className="flex w-full cursor-pointer items-center justify-between rounded-control border border-line bg-slate-50 px-4 py-3 text-left text-base transition-all duration-200 outline-none focus:border-primary focus:bg-white focus:ring-3 focus:ring-primary/15 md:text-[0.95rem]"
              >
                <span className={selectedModules.length ? "text-ink" : "text-slate-400"}>
                  {selectedModules.length > 0
                    ? `${selectedModules.length} application(s) sélectionnée(s)`
                    : dict.auth.appsPlaceholder}
                </span>
                <ChevronDown size={16} className="ml-2 shrink-0 text-slate-400" />
              </button>

              {isDropdownOpen && (
                <div
                  className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/50 p-4"
                  onClick={() => setIsDropdownOpen(false)}
                >
                  <div
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="apps-dialog-title"
                    className="max-h-[80vh] w-full max-w-[550px] overflow-y-auto rounded-xl bg-white p-6 shadow-[0_10px_25px_rgb(0_0_0/0.2)]"
                    onClick={e => e.stopPropagation()}
                  >
                    <div className="mb-6 flex items-center justify-between">
                      <h3 id="apps-dialog-title" className="text-xl font-semibold text-primary-dark">{dict.auth.selectApps}</h3>
                      <Button variant="ghost" size="icon" onClick={() => setIsDropdownOpen(false)} aria-label="Fermer">
                        <X size={20} />
                      </Button>
                    </div>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      {AVAILABLE_MODULES.map(mod => {
                        const isSelected = selectedModules.includes(mod.id);
                        return (
                          <button
                            type="button"
                            key={mod.id}
                            onClick={() => toggleModule(mod.id)}
                            aria-pressed={isSelected}
                            className={cn(
                              "flex cursor-pointer items-center justify-between rounded-lg border px-4 py-3 text-left text-[0.9rem] transition-all duration-200",
                              isSelected ? "border-primary bg-primary-light font-semibold text-primary-dark" : "border-transparent bg-slate-50 text-ink hover:bg-slate-100",
                            )}
                          >
                            <span className="flex items-center gap-2">
                              <AppWindow size={16} className={cn("shrink-0", isSelected ? "text-primary" : "text-slate-400")} />
                              <span className="leading-tight">{mod.label}</span>
                            </span>
                            {isSelected && <Check size={16} className="shrink-0 text-primary" />}
                          </button>
                        )
                      })}
                    </div>
                    <Button size="lg" className="mt-6 w-full" onClick={() => setIsDropdownOpen(false)}>
                      {dict.auth.validateSelection}
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="border-t border-line pt-5">
          <Button type="submit" disabled={isLoading} size="lg" className="w-full">
            {isLoading ? dict.auth.creating : <>{dict.auth.createAccount} <ArrowRight size={18} /></>}
          </Button>
        </div>
      </form>
    </AuthShell>
  )
}
