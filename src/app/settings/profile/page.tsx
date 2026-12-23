import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import ProfileForm from "./ProfileForm";
import TwoFactorCard from "./TwoFactorCard";
import { getDictionary } from "@/lib/i18n/getDictionary";


export default async function ProfilePage() {
  const session = await getServerSession(authOptions);
  const userId = session?.user?.id as string;
  const { dict } = await getDictionary();

  if (!userId) {
    return <div>Non autorisé</div>;
  }

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { name: true, email: true, phone: true, avatarUrl: true, twoFactorEnabled: true, twoFactorRecoveryCodes: true }
  });

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Mon Profil</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Gérez vos informations personnelles et votre sécurité.</p>
        </div>
      </div>

      <ProfileForm user={user ? { name: user.name, email: user.email, phone: user.phone, avatarUrl: user.avatarUrl } : null} />
      {user && (
        <TwoFactorCard
          enabled={user.twoFactorEnabled}
          recoveryCodesLeft={user.twoFactorRecoveryCodes.length}
          email={user.email}
        />
      )}
    </div>
  );
}
