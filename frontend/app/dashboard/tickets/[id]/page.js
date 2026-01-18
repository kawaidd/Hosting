'use client'

import { useEffect, useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { useAuth, useAxios } from '@/hooks/useAuth'

export default function TicketDetailsPage() {
  const router = useRouter()
  const params = useParams()
  const { token, user } = useAuth()
  const axios = useAxios()
  
  const [ticket, setTicket] = useState(null)
  const [replies, setReplies] = useState([])
  const [newReply, setNewReply] = useState('')
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (!token) {
      router.push('/login')
      return
    }
    fetchTicket()
  }, [token])

  const fetchTicket = async () => {
    try {
      const response = await axios.get(`/tickets/${params.id}`)
      setTicket(response.data.ticket)
      setReplies(response.data.replies)
    } catch (error) {
      console.error('Failed to fetch ticket:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleReply = async (e) => {
    e.preventDefault()
    setSubmitting(true)

    try {
      await axios.post(`/tickets/${params.id}/reply`, { message: newReply })
      setNewReply('')
      fetchTicket()
    } catch (error) {
      console.error('Failed to send reply:', error)
      alert('Failed to send reply')
    } finally {
      setSubmitting(false)
    }
  }

  const handleClose = async () => {
    try {
      await axios.put(`/tickets/${params.id}/close`)
      fetchTicket()
    } catch (error) {
      console.error('Failed to close ticket:', error)
    }
  }

  if (loading) {
    return <div className="container mx-auto px-4 py-12 text-center">Loading...</div>
  }

  if (!ticket) {
    return <div className="container mx-auto px-4 py-12 text-center">Ticket not found</div>
  }

  return (
    <div className="container mx-auto px-4 py-12 max-w-4xl">
      <div className="flex justify-between items-start mb-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">{ticket.subject}</h1>
          <div className="flex gap-4 text-sm text-gray-600">
            <span>Status: <span className="font-semibold">{ticket.status}</span></span>
            <span>Priority: <span className="font-semibold">{ticket.priority}</span></span>
            <span>Created: {new Date(ticket.created_at).toLocaleString()}</span>
          </div>
        </div>
        {ticket.status !== 'closed' && (
          <button
            onClick={handleClose}
            className="bg-gray-600 text-white px-4 py-2 rounded hover:bg-gray-700"
          >
            Close Ticket
          </button>
        )}
      </div>

      <div className="space-y-6">
        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center text-white font-bold">
              {user?.first_name?.[0] || 'U'}
            </div>
            <div className="flex-1">
              <div className="flex justify-between items-start mb-2">
                <div>
                  <p className="font-bold">You</p>
                  <p className="text-sm text-gray-500">
                    {new Date(ticket.created_at).toLocaleString()}
                  </p>
                </div>
              </div>
              <p className="text-gray-700 whitespace-pre-wrap">{ticket.message}</p>
            </div>
          </div>
        </div>

        {replies.map((reply) => (
          <div key={reply.id} className="bg-white p-6 rounded-lg shadow">
            <div className="flex items-start gap-4">
              <div className={`w-12 h-12 ${reply.role === 'admin' ? 'bg-green-600' : 'bg-blue-600'} rounded-full flex items-center justify-center text-white font-bold`}>
                {reply.first_name?.[0] || 'U'}
              </div>
              <div className="flex-1">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <p className="font-bold">
                      {reply.first_name} {reply.last_name}
                      {reply.role === 'admin' && (
                        <span className="ml-2 text-xs bg-green-100 text-green-800 px-2 py-1 rounded">
                          Support Team
                        </span>
                      )}
                    </p>
                    <p className="text-sm text-gray-500">
                      {new Date(reply.created_at).toLocaleString()}
                    </p>
                  </div>
                </div>
                <p className="text-gray-700 whitespace-pre-wrap">{reply.message}</p>
              </div>
            </div>
          </div>
        ))}

        {ticket.status !== 'closed' && (
          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="font-bold mb-4">Add Reply</h3>
            <form onSubmit={handleReply} className="space-y-4">
              <textarea
                value={newReply}
                onChange={(e) => setNewReply(e.target.value)}
                className="w-full px-4 py-2 border rounded"
                rows={6}
                placeholder="Type your reply..."
                required
              />
              <button
                type="submit"
                disabled={submitting}
                className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700 disabled:bg-gray-400"
              >
                {submitting ? 'Sending...' : 'Send Reply'}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  )
}
