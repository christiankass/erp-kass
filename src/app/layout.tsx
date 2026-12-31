import type { Metadata, Viewport } from "next";

import "./globals.css";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "./fonts";
import { Toaster } from "react-hot-toast";
import Sidebar from "@/components/Sidebar";
import LicenseGuard from "@/components/LicenseGuard";
import { getDictionary } from "@/lib/i18n/getDictionary";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import UserProfileDropdown from "@/components/UserProfileDropdown";
import Breadcrumbs from "@/components/Breadcrumbs";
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
import NavigationProgress from "@/components/NavigationProgress";
import { Suspense } from "react";

import { prisma } from "@/lib/db";
import { modulesActifs } from "@/lib/modules";
import { getSession, getSessionCompany } from "@/lib/session";

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await getSession();
  let companyName = "kassOne";
  let activeModules: string[] = [];
  let isExpired = false;
  let validUntil = null;
  let avatarUrl = null;

  // Dictionnaire, photo de profil et entreprise lus en parallèle (l'entreprise est
  // mise en cache pour la requête : la page et requireModule la réutilisent).
  const email = session?.user?.email;
  const [{ dict, locale }, dbUser, company] = await Promise.all([
    getDictionary(),
    email ? prisma.user.findUnique({ where: { email }, select: { avatarUrl: true } }) : null,
    getSessionCompany(),
  ]);
  if (dbUser) {
    avatarUrl = dbUser.avatarUrl;
  }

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

  const topbar = (
    <header className="z-[5] flex h-topbar shrink-0 items-center justify-between gap-3 border-b border-line bg-surface py-0 pr-3 pl-14 sm:pr-4 lg:px-8 print:hidden">
      <div className="flex min-w-0 flex-1 items-center">
        {session ? (
          <Breadcrumbs dict={dict} isMainCompany={session.user?.isMainCompany} fallback={companyName} />
        ) : (
          <p className="truncate text-[0.9375rem] font-semibold text-ink">{dict.topbar.welcome}</p>
        )}
      </div>
      <div className="flex shrink-0 items-center gap-2 lg:gap-4">
        <LanguageSwitcher currentLocale={locale} />
        <span className="hidden h-6 w-px bg-line sm:block" aria-hidden="true" />
        <UserProfileDropdown session={session} companyName={companyName} dict={dict} avatarUrl={avatarUrl} />
      </div>
    </header>
  );

  return (
    <html lang="fr" className={`${GeistSans.variable} ${GeistMono.variable}`}>
      <body>
        <Toaster position="bottom-right" />
        <Suspense fallback={null}>
          <NavigationProgress />
        </Suspense>
        <LicenseGuard isExpired={isExpired} validUntil={validUntil}>
          <I18nProvider dict={dict}>
            <LayoutWrapper sidebar={session ? <Sidebar activeModules={activeModules} isMainCompany={session.user?.isMainCompany} companyName={companyName} dict={dict} /> : null} topbar={topbar}>
              {children}
            </LayoutWrapper>
          </I18nProvider>
        </LicenseGuard>
      </body>
    </html>
  );
}
