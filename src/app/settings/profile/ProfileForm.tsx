"use client";

import { useState } from "react";
import { updateUserProfile, updateUserPassword } from "@/app/settings-actions";
import toast from "react-hot-toast";
import Image from "next/image";
import { Camera } from "lucide-react";
import { Button, Card, Input, Label, buttonClasses } from "@/components/ui";
import { cn } from "@/lib/cn";

interface ProfileFormProps {
  user: { name: string; email: string; phone: string | null; avatarUrl: string | null } | null;
}

export default function ProfileForm({ user }: ProfileFormProps) {
  const [loadingProfile, setLoadingProfile] = useState(false);
  const [loadingPassword, setLoadingPassword] = useState(false);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(user?.avatarUrl || null);

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        toast.error("L'image ne doit pas dépasser 2 Mo.");
        e.target.value = '';
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatarPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  async function handleProfileSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoadingProfile(true);
    const formData = new FormData(e.currentTarget);
    const res = await updateUserProfile(formData);
    
    if (res?.error) {
      toast.error(res.error);
    } else {
      toast.success("Profil mis à jour avec succès");
      toast.custom((t) => (
        <div className={cn("rounded-lg bg-blue-500 p-4 text-white shadow-lg", t.visible ? "opacity-100" : "opacity-0")}>
          Si vous avez modifié votre email, vous serez déconnecté au prochain rafraîchissement.
        </div>
      ), { duration: 5000 });
    }
    setLoadingProfile(false);
  }

  async function handlePasswordSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoadingPassword(true);
    const formData = new FormData(e.currentTarget);
    const res = await updateUserPassword(formData);
    
    if (res?.error) {
      toast.error(res.error);
    } else {
      toast.success("Mot de passe modifié avec succès");
      (e.target as HTMLFormElement).reset();
    }
    setLoadingPassword(false);
  }

  return (
    <div className="flex max-w-[800px] flex-col gap-8">
      <Card>
        <h2 className="mb-6 text-xl font-semibold">Informations Personnelles</h2>
        <form onSubmit={handleProfileSubmit} className="flex flex-col gap-5">
          <div className="mb-4 flex flex-wrap items-center gap-6">
            <div className="relative flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-line bg-primary-light">
              {avatarPreview ? (
                <Image src={avatarPreview} alt="Avatar" fill className="object-cover" />
              ) : (
                <span className="text-[2rem] font-bold text-primary-dark">
                  {user?.name?.substring(0, 2).toUpperCase()}
                </span>
              )}
            </div>
            <div>
              <label className={buttonClasses({ variant: "outline", size: "sm" })}>
                <Camera size={16} /> Changer la photo
                <input type="file" name="avatar" accept="image/png, image/jpeg, image/jpg" className="sr-only" onChange={handleAvatarChange} />
              </label>
              <div className="mt-2 text-xs text-muted">JPG, PNG. Max 2 Mo.</div>
            </div>
          </div>

          <div>
            <Label htmlFor="name">Nom complet *</Label>
            <Input id="name" type="text" name="name" defaultValue={user?.name || ''} required />
          </div>
          <div>
            <Label htmlFor="email">Adresse e-mail *</Label>
            <Input id="email" type="email" name="email" defaultValue={user?.email || ''} required />
          </div>
          <div>
            <Label htmlFor="phone">Téléphone</Label>
            <Input id="phone" type="tel" name="phone" defaultValue={user?.phone || ''} placeholder="+243..." />
          </div>
          <div className="mt-4 flex justify-end">
            <Button type="submit" disabled={loadingProfile}>
              {loadingProfile ? "Enregistrement..." : "Enregistrer les modifications"}
            </Button>
          </div>
        </form>
      </Card>

      <Card id="password" className="scroll-mt-6">
        <h2 className="mb-6 text-xl font-semibold text-ink">Sécurité et mot de passe</h2>
        <form onSubmit={handlePasswordSubmit} className="flex flex-col gap-5">
          <div>
            <Label htmlFor="newPassword">Nouveau mot de passe</Label>
            <Input id="newPassword" type="password" name="newPassword" minLength={6} required autoComplete="new-password" />
          </div>
          <div>
            <Label htmlFor="confirmPassword">Confirmer le nouveau mot de passe</Label>
            <Input id="confirmPassword" type="password" name="confirmPassword" minLength={6} required autoComplete="new-password" />
          </div>
          <div className="mt-4 flex justify-end">
            <Button type="submit" disabled={loadingPassword}>
              {loadingPassword ? "Mise à jour..." : "Mettre à jour le mot de passe"}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
