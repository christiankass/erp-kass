import type { Metadata, Viewport } from "next";

import "./globals.css";
import { Toaster } from "react-hot-toast";
import Sidebar from "@/components/Sidebar";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import LicenseGuard from "@/components/LicenseGuard";
import { headers } from "next/headers";
import { getDictionary } from "@/lib/i18n/getDictionary";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import UserProfileDropdown from "@/components/UserProfileDropdown";
import { I18nProvider } from "@/lib/i18n/I18nProvider";



// Largeur de l'appareil, zoom autorisé ; viewport-fit=cover pour gérer l'encoche et la barre d'accueil des iPhone (env(safe-area-inset-*))
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#ffffff",
}

export const metadata: Metadata = {
  title: "kassOne — ERP",
  description: "Système intégré de gestion d'entreprise kassOne",
  icons: {
    icon: '/icon.svg',
  },
  openGraph: {
    title: "kassOne — ERP",
    description: "Le système de gestion intelligent pour piloter toute votre entreprise.",
    url: "https://kassone.com",
    siteName: "kassOne",
    images: [
      {
        url: "/logo_v2.png",
        width: 800,
        height: 600,
        alt: "kassOne Logo",
      }
    ],
    type: "website",
  }
};

import LayoutWrapper from "@/components/LayoutWrapper";

import { prisma } from "@/lib/db";
import { modulesActifs } from "@/lib/modules";

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await getServerSession(authOptions);
  const companyId = session?.user?.companyId;
  let companyName = "kassOne";
  let activeModules: string[] = [];
  let isExpired = false;
  let validUntil = null;
  let avatarUrl = null;

  const { dict, locale } = await getDictionary();

  if (session?.user?.email) {
    const dbUser = await prisma.user.findUnique({ where: { email: session.user.email } });
    if (dbUser) {
      avatarUrl = dbUser.avatarUrl;
    }
  }

  if (companyId) {
    const company = await prisma.company.findUnique({ where: { id: companyId }});
    if (company) {
      companyName = company.name;
      activeModules = modulesActifs(company);
      
      if (company.isMainCompany) {
        isExpired = false;
        validUntil = "À vie (Super-Admin)";
      } else if (company.licenseValidUntil) {
        isExpired = new Date(company.licenseValidUntil) < new Date();
        validUntil = new Date(company.licenseValidUntil).toLocaleDateString('fr-FR');
      } else {
        isExpired = true;
      }
    }
  }

  const topbar = (
    <header className="z-[5] flex h-topbar shrink-0 items-center justify-between gap-3 bg-surface py-0 pr-4 pl-14 shadow-[0_1px_10px_rgb(0_0_0/0.03)] lg:px-8 print:hidden">
      <div className="flex min-w-0 flex-1 items-center">
        {/* Téléphone : nom de l'entreprise seul, sur deux lignes au besoin, au lieu d'un titre coupé */}
        <h2 className="line-clamp-2 text-sm leading-tight font-bold wrap-break-word text-ink sm:truncate sm:text-base lg:text-xl">
          {session ? (
            <>
              <span className="hidden sm:inline">{dict.topbar.space} </span>
              {companyName}
            </>
          ) : (
            dict.topbar.welcome
          )}
        </h2>
      </div>
      <div className="flex shrink-0 items-center gap-3 lg:gap-6">
        <LanguageSwitcher currentLocale={locale} />
        <UserProfileDropdown session={session} companyName={companyName} dict={dict} avatarUrl={avatarUrl} />
      </div>
    </header>
  );

  return (
    <html lang="fr">
      <body>
        <Toaster position="bottom-right" />
        <LicenseGuard isExpired={isExpired} validUntil={validUntil}>
          <I18nProvider dict={dict}>
            <LayoutWrapper sidebar={session ? <Sidebar activeModules={activeModules} isMainCompany={session.user?.isMainCompany} dict={dict} /> : null} topbar={topbar}>
              {children}
            </LayoutWrapper>
          </I18nProvider>
        </LicenseGuard>
      </body>
    </html>
  );
}
