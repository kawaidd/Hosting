import { create } from 'zustand'
import axios from 'axios'

const useAuthStore = create((set) => ({
  user: null,
  token: null,
  setUser: (user) => set({ user }),
  setToken: (token) => set({ token }),
  logout: () => {
    set({ user: null, token: null })
    if (typeof window !== 'undefined') {
      localStorage.removeItem('auth-token')
      localStorage.removeItem('auth-user')
      window.location.href = '/'
    }
  }
}))

if (typeof window !== 'undefined') {
  const savedToken = localStorage.getItem('auth-token')
  const savedUser = localStorage.getItem('auth-user')
  if (savedToken && savedUser) {
    useAuthStore.setState({
      token: savedToken,
      user: JSON.parse(savedUser)
    })
  }
}

export const useAuth = () => {
  const { user, token, setUser, setToken, logout } = useAuthStore()

  const login = async (email, password) => {
    try {
      const response = await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/auth/login`, {
        email,
        password
      })
      setToken(response.data.token)
      setUser(response.data.user)
      if (typeof window !== 'undefined') {
        localStorage.setItem('auth-token', response.data.token)
        localStorage.setItem('auth-user', JSON.stringify(response.data.user))
      }
      return response.data
    } catch (error) {
      throw error.response?.data?.error || 'Login failed'
    }
  }

  const register = async (userData) => {
    try {
      const response = await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/auth/register`, userData)
      setToken(response.data.token)
      setUser(response.data.user)
      if (typeof window !== 'undefined') {
        localStorage.setItem('auth-token', response.data.token)
        localStorage.setItem('auth-user', JSON.stringify(response.data.user))
      }
      return response.data
    } catch (error) {
      throw error.response?.data?.error || 'Registration failed'
    }
  }

  return { user, token, login, register, logout }
}

export const useAxios = () => {
  const { token } = useAuthStore()

  const axiosInstance = axios.create({
    baseURL: process.env.NEXT_PUBLIC_API_URL,
    headers: token ? { Authorization: `Bearer ${token}` } : {}
  })

  return axiosInstance
}
