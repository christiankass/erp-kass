import "next-auth"
import "next-auth/jwt"

declare module "next-auth" {
  interface User {
    role: string
    companyId: string | null
    branchId: string | null
    isMainCompany: boolean
  }

  interface Session {
    user: {
      id: string
      name?: string | null
      email?: string | null
      image?: string | null
      role: string
      companyId: string
      branchId: string | null
      isMainCompany: boolean
    }
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id?: string
    role?: string
    companyId?: string | null
    branchId?: string | null
    isMainCompany?: boolean
  }
}
