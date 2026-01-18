'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth, useAxios } from '@/hooks/useAuth'
import Link from 'next/link'

export default function DashboardPage() {
  const router = useRouter()
  const { user, token } = useAuth()
  const axios = useAxios()
  
  const [subscriptions, setSubscriptions] = useState([])
  const [servers, setServers] = useState([])
  const [tickets, setTickets] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!token) {
      router.push('/login')
      return
    }
    fetchData()
  }, [token])

  const fetchData = async () => {
    try {
      const [subsRes, serversRes, ticketsRes] = await Promise.all([
        axios.get('/billing/subscriptions'),
        axios.get('/servers'),
        axios.get('/tickets')
      ])
      setSubscriptions(subsRes.data)
      setServers(serversRes.data)
      setTickets(ticketsRes.data)
    } catch (error) {
      console.error('Failed to fetch data:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return <div className="container mx-auto px-4 py-12 text-center">Loading...</div>
  }

  return (
    <div className="container mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold mb-8">Dashboard</h1>

      <div className="grid md:grid-cols-3 gap-6 mb-12">
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-xl font-semibold mb-2">Active Subscriptions</h3>
          <p className="text-4xl font-bold">{subscriptions.length}</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-xl font-semibold mb-2">Active Servers</h3>
          <p className="text-4xl font-bold">{servers.length}</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-xl font-semibold mb-2">Open Tickets</h3>
          <p className="text-4xl font-bold">
            {tickets.filter(t => t.status !== 'closed').length}
          </p>
        </div>
      </div>

      <section className="mb-12">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-bold">My Servers</h2>
          <Link 
            href="/dashboard/servers/new"
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
          >
            Create Server
          </Link>
        </div>
        
        {servers.length === 0 ? (
          <p className="text-gray-500">No servers yet. Create your first server!</p>
        ) : (
          <div className="grid md:grid-cols-2 gap-4">
            {servers.map((server) => (
              <div key={server.id} className="bg-white p-6 rounded-lg shadow">
                <h3 className="text-xl font-bold mb-2">{server.name}</h3>
                <p className="text-gray-600 mb-2">Plan: {server.plan_name}</p>
                <p className="text-gray-600 mb-4">Status: {server.status}</p>
                <Link
                  href={`/dashboard/servers/${server.id}`}
                  className="text-blue-600 hover:underline"
                >
                  Manage Server →
                </Link>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="mb-12">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-bold">My Subscriptions</h2>
          <Link 
            href="/pricing"
            className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
          >
            New Subscription
          </Link>
        </div>

        {subscriptions.length === 0 ? (
          <p className="text-gray-500">No active subscriptions.</p>
        ) : (
          <div className="space-y-4">
            {subscriptions.map((sub) => (
              <div key={sub.id} className="bg-white p-6 rounded-lg shadow flex justify-between">
                <div>
                  <h3 className="text-xl font-bold">{sub.plan_name}</h3>
                  <p className="text-gray-600">Status: {sub.status}</p>
                  <p className="text-gray-600">
                    Next billing: {new Date(sub.next_billing_date).toLocaleDateString()}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold">${sub.price}/mo</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section>
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-bold">Support Tickets</h2>
          <Link 
            href="/dashboard/tickets/new"
            className="bg-purple-600 text-white px-4 py-2 rounded hover:bg-purple-700"
          >
            New Ticket
          </Link>
        </div>

        {tickets.length === 0 ? (
          <p className="text-gray-500">No support tickets.</p>
        ) : (
          <div className="space-y-4">
            {tickets.map((ticket) => (
              <div key={ticket.id} className="bg-white p-6 rounded-lg shadow">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="text-xl font-bold mb-2">{ticket.subject}</h3>
                    <p className="text-gray-600 mb-2">Status: {ticket.status}</p>
                    <p className="text-sm text-gray-500">
                      Created: {new Date(ticket.created_at).toLocaleString()}
                    </p>
                  </div>
                  <Link
                    href={`/dashboard/tickets/${ticket.id}`}
                    className="text-blue-600 hover:underline"
                  >
                    View →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
