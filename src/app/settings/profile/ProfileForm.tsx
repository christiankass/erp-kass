"use client";

import { useState } from "react";
import { updateUserProfile, updateUserPassword } from "@/app/settings-actions";
import toast from "react-hot-toast";
import Image from "next/image";
import { Camera } from "lucide-react";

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
        <div style={{ background: '#3b82f6', color: 'white', padding: '1rem', borderRadius: '8px', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}>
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
    <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '2rem', maxWidth: '800px' }}>
      <div className="card">
        <h2 style={{ fontSize: '1.25rem', marginBottom: '1.5rem', fontWeight: 600 }}>Informations Personnelles</h2>
        <form onSubmit={handleProfileSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', marginBottom: '1rem' }}>
            <div style={{ position: 'relative', width: '80px', height: '80px', borderRadius: '50%', overflow: 'hidden', background: '#e0f2fe', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '2px solid var(--border-color)' }}>
              {avatarPreview ? (
                <Image src={avatarPreview} alt="Avatar" fill style={{ objectFit: 'cover' }} />
              ) : (
                <span style={{ fontSize: '2rem', fontWeight: 'bold', color: 'var(--primary-dark)' }}>
                  {user?.name?.substring(0, 2).toUpperCase()}
                </span>
              )}
            </div>
            <div>
              <label className="btn" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', padding: '0.5rem 1rem', fontSize: '0.9rem' }}>
                <Camera size={16} /> Changer la photo
                <input type="file" name="avatar" accept="image/png, image/jpeg, image/jpg" style={{ display: 'none' }} onChange={handleAvatarChange} />
              </label>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.5rem' }}>JPG, PNG. Max 2 Mo.</div>
            </div>
          </div>

          <div>
            <label className="form-label">Nom complet *</label>
            <input type="text" name="name" className="form-input" defaultValue={user?.name || ''} required />
          </div>
          <div>
            <label className="form-label">Adresse e-mail *</label>
            <input type="email" name="email" className="form-input" defaultValue={user?.email || ''} required />
          </div>
          <div>
            <label className="form-label">Téléphone</label>
            <input type="tel" name="phone" className="form-input" defaultValue={user?.phone || ''} placeholder="+243..." />
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1rem' }}>
            <button type="submit" className="btn btn-primary" disabled={loadingProfile}>
              {loadingProfile ? "Enregistrement..." : "Enregistrer les modifications"}
            </button>
          </div>
        </form>
      </div>

      <div className="card" id="password">
        <h2 style={{ fontSize: '1.25rem', marginBottom: '1.5rem', fontWeight: 600, color: 'var(--text-primary)' }}>Sécurité et mot de passe</h2>
        <form onSubmit={handlePasswordSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div>
            <label className="form-label">Nouveau mot de passe</label>
            <input type="password" name="newPassword" className="form-input" minLength={6} required />
          </div>
          <div>
            <label className="form-label">Confirmer le nouveau mot de passe</label>
            <input type="password" name="confirmPassword" className="form-input" minLength={6} required />
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1rem' }}>
            <button type="submit" className="btn btn-primary" disabled={loadingPassword}>
              {loadingPassword ? "Mise à jour..." : "Mettre à jour le mot de passe"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
