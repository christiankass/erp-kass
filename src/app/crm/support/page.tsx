"use client"

import { useState, useEffect } from "react"
import { ArrowLeft } from "lucide-react"
import { Button, Input, PageHeader } from "@/components/ui"
import { cn } from "@/lib/cn"

type SupportMessage = { id: string, sender: string, text: string }
type SupportSession = { id: string, visitorName: string | null, messages: SupportMessage[] }

export default function SupportChatPage() {
  const [sessions, setSessions] = useState<SupportSession[]>([])
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null)
  const [messages, setMessages] = useState<SupportMessage[]>([])
  const [replyText, setReplyText] = useState("")

  const fetchSessions = async () => {
    try {
      const res = await fetch('/api/support/chat')
      if (res.ok) {
        const data = await res.json()
        setSessions(data)
      }
    } catch (e) {
      console.error(e)
    }
  }

  const fetchMessages = async (sid: string) => {
    try {
      const res = await fetch('/api/support/chat?sessionId=' + sid)
      if (res.ok) {
        const data = await res.json()
        setMessages(data)
      }
    } catch (e) {
      console.error(e)
    }
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- chargement réseau, setState après await
    fetchSessions()
    const interval = setInterval(fetchSessions, 5000)
    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    if (activeSessionId) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- chargement réseau, setState après await
      fetchMessages(activeSessionId)
      const interval = setInterval(() => fetchMessages(activeSessionId), 3000)
      return () => clearInterval(interval)
    }
  }, [activeSessionId])

  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!replyText.trim() || !activeSessionId) return

    try {
      const res = await fetch('/api/support/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId: activeSessionId, text: replyText })
      })

      if (res.ok) {
        setReplyText("")
        fetchMessages(activeSessionId)
      }
    } catch (error) {
      console.error(error)
    }
  }

  return (
    <div>
      <PageHeader title="Support Client en Ligne" className="md:mb-6" />

      <div className="flex h-[calc(100dvh-160px)] min-h-[480px] flex-col overflow-hidden rounded-xl border border-line bg-white md:flex-row">
        {/* Liste des conversations */}
        <div className={cn("flex min-h-0 flex-col border-line md:w-[300px] md:border-r", activeSessionId ? "hidden md:flex" : "flex flex-1 md:flex-none")}>
          <div className="border-b border-line p-4 font-bold">Conversations Actives</div>
          <div className="flex-1 overflow-y-auto">
            {sessions.map(s => (
              <button
                type="button"
                key={s.id}
                onClick={() => setActiveSessionId(s.id)}
                className={cn(
                  "block w-full cursor-pointer border-b border-line p-4 text-left transition-colors hover:bg-slate-50",
                  activeSessionId === s.id && "bg-slate-100",
                )}
              >
                <div className="mb-1 font-medium">{s.visitorName || "Visiteur Anonyme"}</div>
                <div className="truncate text-xs text-muted">
                  {s.messages && s.messages.length > 0 ? s.messages[0].text : 'Nouvelle session'}
                </div>
              </button>
            ))}
            {sessions.length === 0 && (
              <div className="p-5 text-center text-muted">Aucune conversation active</div>
            )}
          </div>
        </div>

        {/* Zone de discussion */}
        <div className={cn("min-h-0 flex-1 flex-col bg-slate-50", activeSessionId ? "flex" : "hidden md:flex")}>
          {activeSessionId ? (
            <>
              <div className="flex items-center gap-2 border-b border-line bg-white p-4 font-bold">
                <button type="button" onClick={() => setActiveSessionId(null)} className="cursor-pointer rounded-md p-1 text-muted hover:bg-slate-100 md:hidden" aria-label="Retour aux conversations">
                  <ArrowLeft size={18} />
                </button>
                Conversation avec le visiteur
              </div>
              <div className="flex flex-1 flex-col gap-3 overflow-y-auto p-5">
                {messages.map((m, i) => {
                  const isAgent = m.sender === 'AGENT'
                  return (
                    <div
                      key={i}
                      className={cn(
                        "max-w-[85%] rounded-2xl px-4 py-3 md:max-w-[70%]",
                        isAgent ? "self-end rounded-br-sm bg-primary text-white" : "self-start rounded-bl-sm border border-line bg-white text-ink",
                      )}
                    >
                      {m.text}
                    </div>
                  )
                })}
              </div>
              <div className="border-t border-line bg-white p-4">
                <form onSubmit={handleSendReply} className="flex gap-2.5">
                  <Input
                    type="text"
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder="Écrivez votre réponse..."
                    aria-label="Votre réponse"
                    className="flex-1 rounded-full py-2.5"
                  />
                  <Button type="submit" className="rounded-full px-6">Envoyer</Button>
                </form>
              </div>
            </>
          ) : (
            <div className="flex flex-1 items-center justify-center p-6 text-center text-muted">
              Sélectionnez une conversation pour répondre
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
