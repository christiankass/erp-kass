"use server"

import { prisma } from "@/lib/db"
import { revalidatePath } from "next/cache"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"

async function getSessionCompanyId() {
  const session = await getServerSession(authOptions)
  return (session?.user as any)?.companyId as string | undefined
}

// ─── Projets ──────────────────────────────────────────────────────────────────

export async function getProjects() {
  const companyId = await getSessionCompanyId()
  if (!companyId) return []
  return await prisma.project.findMany({
    where: { companyId },
    include: { tasks: true },
    orderBy: { createdAt: 'desc' }
  })
}

export async function createProject(formData: FormData) {
  const companyId = await getSessionCompanyId()
  if (!companyId) return

  const name = formData.get('name') as string
  const description = formData.get('description') as string
  if (!name) return

  await prisma.project.create({ data: { name, description, status: 'PLANNING', companyId } })
  revalidatePath('/ops/projects')
}

export async function updateProjectStatus(id: string, status: string) {
  const companyId = await getSessionCompanyId()
  if (!companyId) return
  await prisma.project.updateMany({ where: { id, companyId }, data: { status } })
  revalidatePath('/ops/projects')
}

export async function deleteProject(id: string) {
  const companyId = await getSessionCompanyId()
  if (!companyId) return
  await prisma.project.deleteMany({ where: { id, companyId } })
  revalidatePath('/ops/projects')
}

// ─── Tâches ───────────────────────────────────────────────────────────────────

export async function getTasks() {
  const companyId = await getSessionCompanyId()
  if (!companyId) return []
  return await prisma.projectTask.findMany({
    where: { project: { companyId } },
    include: { project: true },
    orderBy: { createdAt: 'desc' }
  })
}

export async function createTask(formData: FormData) {
  const companyId = await getSessionCompanyId()
  if (!companyId) return

  const title = formData.get('title') as string
  const projectId = formData.get('projectId') as string
  if (!title || !projectId) return

  // Vérifie que le projet appartient bien à cette entreprise
  const project = await prisma.project.findFirst({ where: { id: projectId, companyId } })
  if (!project) return

  await prisma.projectTask.create({ data: { title, projectId, status: 'TODO' } })
  revalidatePath('/ops/tasks')
}

export async function updateTaskStatus(id: string, status: string) {
  const companyId = await getSessionCompanyId()
  if (!companyId) return

  // Vérifie que la tâche appartient à un projet de cette entreprise
  const task = await prisma.projectTask.findFirst({ where: { id }, include: { project: true } })
  if (!task || task.project.companyId !== companyId) return

  await prisma.projectTask.update({ where: { id }, data: { status } })
  revalidatePath('/ops/tasks')
}

// ─── Équipements (Assets) ─────────────────────────────────────────────────────

export async function getAssets() {
  const companyId = await getSessionCompanyId()
  if (!companyId) return []
  return await prisma.asset.findMany({ where: { companyId }, orderBy: { createdAt: 'desc' } })
}

export async function createAsset(formData: FormData) {
  const companyId = await getSessionCompanyId()
  if (!companyId) return

  const name = formData.get('name') as string
  const category = formData.get('category') as string
  const value = parseFloat(formData.get('value') as string)
  if (!name) return

  await prisma.asset.create({ data: { name, category, value: isNaN(value) ? 0 : value, companyId } })
  revalidatePath('/ops/assets')
}

export async function deleteAsset(id: string) {
  const companyId = await getSessionCompanyId()
  if (!companyId) return
  await prisma.asset.deleteMany({ where: { id, companyId } })
  revalidatePath('/ops/assets')
}
