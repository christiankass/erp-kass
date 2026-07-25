import type { Metadata } from "next";

import "./globals.css";
import { Toaster } from "react-hot-toast";
import Link from "next/link";
import Sidebar from "@/components/Sidebar";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import SignOutButton from "@/components/SignOutButton";
import SignInButton from "@/components/SignInButton";
import LicenseGuard from "@/components/LicenseGuard";
import { headers } from "next/headers";
import { getDictionary } from "@/lib/i18n/getDictionary";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import UserProfileDropdown from "@/components/UserProfileDropdown";
import { I18nProvider } from "@/lib/i18n/I18nProvider";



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

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await getServerSession(authOptions);
  const companyId = (session?.user as any)?.companyId;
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
      activeModules = company.activeModules;
      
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
    <header className="erp-topbar">
      <div className="topbar-left" style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
        <h2 style={{ color: 'var(--text-primary)', fontSize: '1.25rem', fontWeight: 700 }}>
          {session ? `${dict.topbar.space} ${companyName}` : dict.topbar.welcome}
        </h2>
      </div>
      <div className="topbar-right" style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
        <div className="topbar-search">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ color: 'var(--text-secondary)' }}><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
          <input type="text" placeholder={dict.topbar.search} />
        </div>
        <LanguageSwitcher currentLocale={locale} />
        <UserProfileDropdown session={session} companyName={companyName} dict={dict} avatarUrl={avatarUrl} />
      </div>
    </header>
  );

  return (
    <html lang="fr">
      <body style={{ fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', 'Inter', Roboto, Oxygen, sans-serif" }}>
        <Toaster position="bottom-right" />
        <LicenseGuard isExpired={isExpired} validUntil={validUntil}>
          <I18nProvider dict={dict}>
            <LayoutWrapper sidebar={session ? <Sidebar activeModules={activeModules} isMainCompany={(session.user as any)?.isMainCompany} dict={dict} /> : null} topbar={topbar}>
              {children}
            </LayoutWrapper>
          </I18nProvider>
        </LicenseGuard>
      </body>
    </html>
  );
}
