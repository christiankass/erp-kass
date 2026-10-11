import { NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

export async function GET(request: Request) {
  const session = await getServerSession(authOptions)
  
  // Les conversations du site public appartiennent à l'équipe kassOne (entreprise Super-Admin)
  if (!session || !(session.user as any)?.isMainCompany) {
    return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
  }

  const { searchParams } = new URL(request.url)
  const sessionId = searchParams.get('sessionId')

  try {
    if (sessionId) {
      // Récupère les messages d'une session spécifique
      const messages = await prisma.chatMessage.findMany({
        where: { sessionId },
        orderBy: { createdAt: 'asc' }
      })
      return NextResponse.json(messages)
    } else {
      // Récupère la liste de toutes les sessions
      const sessions = await prisma.chatSession.findMany({
        orderBy: { updatedAt: 'desc' },
        include: {
          messages: {
            orderBy: { createdAt: 'desc' },
            take: 1
          }
        }
      })
      return NextResponse.json(sessions)
    }
  } catch (error) {
    return NextResponse.json({ error: 'Erreur Serveur' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  const authSession = await getServerSession(authOptions)
  
  if (!authSession || !(authSession.user as any)?.isMainCompany) {
    return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
  }

  try {
    const body = await request.json()
    const { sessionId, text } = body

    if (!sessionId || !text) {
      return NextResponse.json({ error: 'Session ID et texte requis' }, { status: 400 })
    }

    // Créer le message
    const message = await prisma.chatMessage.create({
      data: {
        sessionId,
        sender: 'AGENT',
        text
      }
    })

    // Mettre à jour la session
    await prisma.chatSession.update({
      where: { id: sessionId },
      data: { updatedAt: new Date() }
    })

    return NextResponse.json(message)
  } catch (error) {
    console.error('Erreur Support Chat API:', error)
    return NextResponse.json({ error: "Erreur lors de l'envoi de la réponse" }, { status: 500 })
  }
}
