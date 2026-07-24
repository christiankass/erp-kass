import { NextResponse } from 'next/server'
import { prisma } from '@/lib/db'

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const sessionId = searchParams.get('sessionId')

  if (!sessionId) {
    return NextResponse.json({ error: 'Session ID requis' }, { status: 400 })
  }

  try {
    const messages = await prisma.chatMessage.findMany({
      where: { sessionId },
      orderBy: { createdAt: 'asc' }
    })
    return NextResponse.json(messages)
  } catch (error) {
    return NextResponse.json({ error: 'Erreur lors de la récupération des messages' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { sessionId, text } = body

    if (!text) {
      return NextResponse.json({ error: 'Le texte du message est requis' }, { status: 400 })
    }

    let activeSessionId = sessionId

    // Si pas de session, on en crée une nouvelle
    if (!activeSessionId) {
      const newSession = await prisma.chatSession.create({
        data: { status: 'OPEN' }
      })
      activeSessionId = newSession.id
    } else {
      // Mettre à jour le updatedAt de la session pour la faire remonter
      await prisma.chatSession.update({
        where: { id: activeSessionId },
        data: { updatedAt: new Date() }
      }).catch(() => null) // Ignore si la session n'existe pas
    }

    // Créer le message
    const message = await prisma.chatMessage.create({
      data: {
        sessionId: activeSessionId,
        sender: 'VISITOR',
        text
      }
    })

    return NextResponse.json({ sessionId: activeSessionId, message })
  } catch (error) {
    console.error('Erreur Chat API:', error)
    return NextResponse.json({ error: "Erreur lors de l'envoi du message" }, { status: 500 })
  }
}
