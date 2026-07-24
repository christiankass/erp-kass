import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { PrismaClient } from "@prisma/client";
import ProfileForm from "./ProfileForm";
import { getDictionary } from "@/lib/i18n/getDictionary";

const prisma = new PrismaClient();

export default async function ProfilePage() {
  const session = await getServerSession(authOptions);
  const userId = (session?.user as any)?.id as string;
  const { dict } = await getDictionary();

  if (!userId) {
    return <div>Non autorisé</div>;
  }

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { name: true, email: true, phone: true }
  });

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Mon Profil</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Gérez vos informations personnelles et votre sécurité.</p>
        </div>
      </div>

      <ProfileForm user={user} />
    </div>
  );
}
