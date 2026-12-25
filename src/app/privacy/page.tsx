import { PublicShell } from "@/components/public/PublicShell"

export default function PrivacyPage() {
  return (
    <PublicShell
      title="Politique de Confidentialité"
      subtitle="Dernière mise à jour : Juillet 2026"
      hero="light"
      width="narrow"
    >
        <div className="rounded-card border border-slate-200 bg-white p-6 shadow-[0_4px_20px_rgb(0_0_0/0.03)] sm:p-10 md:p-[50px]">
          <h2 className="mb-4 text-[1.6rem] font-bold text-slate-900">1. Collecte des informations</h2>
          <p className="mb-9 leading-[1.8]">
            Nous recueillons des informations lorsque vous vous inscrivez sur notre site, lorsque vous vous connectez à votre compte, faites un achat, participez à un concours, et / ou lorsque vous vous déconnectez. Les informations recueillies incluent votre nom, votre adresse e-mail, numéro de téléphone, et / ou carte de crédit.
          </p>

          <h2 className="mb-4 text-[1.6rem] font-bold text-slate-900">2. Utilisation des informations</h2>
          <p className="mb-4 leading-[1.8]">
            Toutes les informations que nous recueillons auprès de vous peuvent être utilisées pour :
          </p>
          <ul className="mb-9 list-disc pl-5 leading-[1.8] text-slate-500">
            <li>Personnaliser votre expérience et répondre à vos besoins individuels</li>
            <li>Fournir un contenu publicitaire personnalisé</li>
            <li>Améliorer notre site Web et le service client</li>
            <li>Vous contacter par e-mail</li>
          </ul>

          <h2 className="mb-4 text-[1.6rem] font-bold text-slate-900">3. Protection des données</h2>
          <p className="leading-[1.8]">
            Nous mettons en œuvre une variété de mesures de sécurité pour préserver la sécurité de vos informations personnelles. Nous utilisons un cryptage à la pointe de la technologie pour protéger les informations sensibles transmises en ligne. Nous protégeons également vos informations hors ligne. Seuls les employés qui ont besoin d&apos;effectuer un travail spécifique ont accès aux informations personnelles identifiables.
          </p>
        </div>
    </PublicShell>
  )
}
