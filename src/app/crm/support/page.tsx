"use client"

import { useState, useEffect } from "react"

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
      <div className="page-header">
        <h1 className="page-title">Support Client en Ligne</h1>
      </div>

      <div style={{ display: 'flex', height: 'calc(100vh - 160px)', background: 'white', borderRadius: '12px', border: '1px solid var(--border)', overflow: 'hidden' }}>
        {/* Sidebar Sessions */}
        <div style={{ width: '300px', borderRight: '1px solid var(--border)', display: 'flex', flexDirection: 'column' }}>
          <div style={{ padding: '16px', borderBottom: '1px solid var(--border)', fontWeight: 'bold' }}>
            Conversations Actives
          </div>
          <div style={{ flex: 1, overflowY: 'auto' }}>
            {sessions.map(s => (
              <div 
                key={s.id} 
                onClick={() => setActiveSessionId(s.id)}
                style={{ 
                  padding: '16px', 
                  borderBottom: '1px solid var(--border)', 
                  cursor: 'pointer',
                  background: activeSessionId === s.id ? 'var(--light)' : 'white'
                }}
              >
                <div style={{ fontWeight: '500', marginBottom: '4px' }}>
                  {s.visitorName || "Visiteur Anonyme"}
                </div>
                <div style={{ fontSize: '12px', color: 'var(--muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {s.messages && s.messages.length > 0 ? s.messages[0].text : 'Nouvelle session'}
                </div>
              </div>
            ))}
            {sessions.length === 0 && (
              <div style={{ padding: '20px', textAlign: 'center', color: 'var(--muted)' }}>
                Aucune conversation active
              </div>
            )}
          </div>
        </div>

        {/* Chat Area */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', background: 'var(--light)' }}>
          {activeSessionId ? (
            <>
              <div style={{ padding: '16px', borderBottom: '1px solid var(--border)', background: 'white', fontWeight: 'bold' }}>
                Conversation avec le visiteur
              </div>
              <div style={{ flex: 1, padding: '20px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {messages.map((m, i) => {
                  const isAgent = m.sender === 'AGENT'
                  return (
                    <div key={i} style={{ 
                      maxWidth: '70%', 
                      padding: '12px 16px', 
                      borderRadius: '16px',
                      alignSelf: isAgent ? 'flex-end' : 'flex-start',
                      background: isAgent ? 'var(--primary)' : 'white',
                      color: isAgent ? 'white' : 'var(--text)',
                      border: isAgent ? 'none' : '1px solid var(--border)',
                      borderBottomRightRadius: isAgent ? '4px' : '16px',
                      borderBottomLeftRadius: !isAgent ? '4px' : '16px',
                    }}>
                      {m.text}
                    </div>
                  )
                })}
              </div>
              <div style={{ padding: '16px', background: 'white', borderTop: '1px solid var(--border)' }}>
                <form onSubmit={handleSendReply} style={{ display: 'flex', gap: '10px' }}>
                  <input 
                    type="text" 
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder="Écrivez votre réponse..." 
                    style={{ flex: 1, padding: '10px 16px', borderRadius: '99px', border: '1px solid var(--border)', outline: 'none' }}
                  />
                  <button type="submit" className="btn btn-primary" style={{ borderRadius: '99px', padding: '0 24px' }}>
                    Envoyer
                  </button>
                </form>
              </div>
            </>
          ) : (
            <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--muted)' }}>
              Sélectionnez une conversation pour répondre
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
