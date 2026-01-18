'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth, useAxios } from '@/hooks/useAuth'

export default function AdminPage() {
  const router = useRouter()
  const { user, token } = useAuth()
  const axios = useAxios()
  
  const [activeTab, setActiveTab] = useState('users')
  const [users, setUsers] = useState([])
  const [subscriptions, setSubscriptions] = useState([])
  const [servers, setServers] = useState([])
  const [tickets, setTickets] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!token || user?.role !== 'admin') {
      router.push('/dashboard')
      return
    }
    fetchData()
  }, [token, user])

  const fetchData = async () => {
    try {
      const [usersRes, subsRes, serversRes, ticketsRes] = await Promise.all([
        axios.get('/admin/users'),
        axios.get('/admin/subscriptions'),
        axios.get('/admin/servers'),
        axios.get('/admin/tickets')
      ])
      setUsers(usersRes.data)
      setSubscriptions(subsRes.data)
      setServers(serversRes.data)
      setTickets(ticketsRes.data)
    } catch (error) {
      console.error('Failed to fetch admin data:', error)
    } finally {
      setLoading(false)
    }
  }

  const updateUserRole = async (userId, newRole) => {
    try {
      await axios.put(`/admin/users/${userId}/role`, { role: newRole })
      fetchData()
    } catch (error) {
      console.error('Failed to update role:', error)
    }
  }

  if (loading) {
    return <div className="container mx-auto px-4 py-12 text-center">Loading...</div>
  }

  return (
    <div className="container mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold mb-8">Admin Panel</h1>

      <div className="mb-8 flex gap-4">
        <button
          onClick={() => setActiveTab('users')}
          className={`px-4 py-2 rounded ${activeTab === 'users' ? 'bg-blue-600 text-white' : 'bg-gray-200'}`}
        >
          Users ({users.length})
        </button>
        <button
          onClick={() => setActiveTab('subscriptions')}
          className={`px-4 py-2 rounded ${activeTab === 'subscriptions' ? 'bg-blue-600 text-white' : 'bg-gray-200'}`}
        >
          Subscriptions ({subscriptions.length})
        </button>
        <button
          onClick={() => setActiveTab('servers')}
          className={`px-4 py-2 rounded ${activeTab === 'servers' ? 'bg-blue-600 text-white' : 'bg-gray-200'}`}
        >
          Servers ({servers.length})
        </button>
        <button
          onClick={() => setActiveTab('tickets')}
          className={`px-4 py-2 rounded ${activeTab === 'tickets' ? 'bg-blue-600 text-white' : 'bg-gray-200'}`}
        >
          Tickets ({tickets.length})
        </button>
      </div>

      {activeTab === 'users' && (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left">Email</th>
                <th className="px-6 py-3 text-left">Name</th>
                <th className="px-6 py-3 text-left">Role</th>
                <th className="px-6 py-3 text-left">Created</th>
                <th className="px-6 py-3 text-left">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id} className="border-t">
                  <td className="px-6 py-4">{user.email}</td>
                  <td className="px-6 py-4">{user.first_name} {user.last_name}</td>
                  <td className="px-6 py-4">
                    <select
                      value={user.role}
                      onChange={(e) => updateUserRole(user.id, e.target.value)}
                      className="border rounded px-2 py-1"
                    >
                      <option value="user">User</option>
                      <option value="admin">Admin</option>
                    </select>
                  </td>
                  <td className="px-6 py-4">{new Date(user.created_at).toLocaleDateString()}</td>
                  <td className="px-6 py-4">
                    <button className="text-red-600 hover:underline">Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'subscriptions' && (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left">User</th>
                <th className="px-6 py-3 text-left">Plan</th>
                <th className="px-6 py-3 text-left">Status</th>
                <th className="px-6 py-3 text-left">Next Billing</th>
              </tr>
            </thead>
            <tbody>
              {subscriptions.map((sub) => (
                <tr key={sub.id} className="border-t">
                  <td className="px-6 py-4">{sub.email}</td>
                  <td className="px-6 py-4">{sub.plan_name}</td>
                  <td className="px-6 py-4">{sub.status}</td>
                  <td className="px-6 py-4">
                    {new Date(sub.next_billing_date).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'servers' && (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left">Server Name</th>
                <th className="px-6 py-3 text-left">User</th>
                <th className="px-6 py-3 text-left">Plan</th>
                <th className="px-6 py-3 text-left">Status</th>
              </tr>
            </thead>
            <tbody>
              {servers.map((server) => (
                <tr key={server.id} className="border-t">
                  <td className="px-6 py-4">{server.name}</td>
                  <td className="px-6 py-4">{server.email}</td>
                  <td className="px-6 py-4">{server.plan_name}</td>
                  <td className="px-6 py-4">{server.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'tickets' && (
        <div className="space-y-4">
          {tickets.map((ticket) => (
            <div key={ticket.id} className="bg-white p-6 rounded-lg shadow">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="text-xl font-bold mb-2">{ticket.subject}</h3>
                  <p className="text-gray-600">From: {ticket.email}</p>
                  <p className="text-gray-600">Status: {ticket.status}</p>
                  <p className="text-gray-600">Priority: {ticket.priority}</p>
                </div>
                <button className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">
                  View Details
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
