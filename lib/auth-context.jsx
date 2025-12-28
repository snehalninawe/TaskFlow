"use client"

import { createContext, useContext, useState, useEffect } from "react"

const AuthContext = createContext(undefined)

const USERS_KEY = "taskflow_users"
const CURRENT_USER_KEY = "taskflow_current_user"
const NOTIFICATIONS_KEY = "taskflow_notifications"
const ADMIN_EMAIL = "admin@taskflow.com"
const ADMIN_PASSWORD = "admin123"

const initializeAdmin = () => {
  if (typeof window === "undefined") return

  const adminKey = "taskflow_admin_email"
  if (!localStorage.getItem(adminKey)) {
    localStorage.setItem(adminKey, ADMIN_EMAIL)
  }
}

const initializeUsers = () => {
  if (typeof window === "undefined") return []

  try {
    const stored = localStorage.getItem(USERS_KEY)

    if (!stored) {
      const defaultUsers = [
        {
          id: "1",
          name: "Admin User",
          email: ADMIN_EMAIL,
          password: ADMIN_PASSWORD,
          role: "admin",
        },
      ]
      localStorage.setItem(USERS_KEY, JSON.stringify(defaultUsers))
      return defaultUsers
    }

    const parsed = JSON.parse(stored)
    const adminUserIndex = parsed.findIndex((u) => u.email === ADMIN_EMAIL)
    if (adminUserIndex !== -1) {
      parsed[adminUserIndex].password = ADMIN_PASSWORD
      parsed[adminUserIndex].role = "admin"
      localStorage.setItem(USERS_KEY, JSON.stringify(parsed))
    } else {
      parsed.push({
        id: "1",
        name: "Admin User",
        email: ADMIN_EMAIL,
        password: ADMIN_PASSWORD,
        role: "admin",
      })
      localStorage.setItem(USERS_KEY, JSON.stringify(parsed))
    }
    return parsed
  } catch (error) {
    console.error("Error initializing users:", error)
    return []
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [notifications, setNotifications] = useState([])

  useEffect(() => {
    initializeAdmin()
    initializeUsers()

    const storedUser = localStorage.getItem(CURRENT_USER_KEY)
    if (storedUser) {
      try {
        const parsedUser = JSON.parse(storedUser)
        if (parsedUser.email !== ADMIN_EMAIL && parsedUser.role === "admin") {
          parsedUser.role = "member"
        }
        const users = JSON.parse(localStorage.getItem(USERS_KEY) || "[]")
        const validUser = users.find((u) => u.id === parsedUser.id)
        if (validUser) {
          const { password, ...userWithoutPassword } = validUser
          if (userWithoutPassword.email !== ADMIN_EMAIL) {
            userWithoutPassword.role = "member"
          }
          setUser(userWithoutPassword)
        } else {
          localStorage.removeItem(CURRENT_USER_KEY)
        }
      } catch (error) {
        console.error("Error loading user:", error)
        localStorage.removeItem(CURRENT_USER_KEY)
      }
    }

    if (typeof window !== "undefined") {
      const storedNotifications = localStorage.getItem(NOTIFICATIONS_KEY)
      if (storedNotifications) {
        setNotifications(JSON.parse(storedNotifications))
      }
    }

    setIsLoading(false)
  }, [])

  const login = async (email, password) => {
    try {
      if (email === ADMIN_EMAIL && password !== ADMIN_PASSWORD) {
        throw new Error("Invalid admin password")
      }

      const usersJson = localStorage.getItem(USERS_KEY)
      const users = JSON.parse(usersJson || "[]")

      const foundUser = users.find((u) => u.email === email && u.password === password)

      if (!foundUser) {
        throw new Error("Invalid email or password")
      }

      if (foundUser.email !== ADMIN_EMAIL && foundUser.role === "admin") {
        foundUser.role = "member"
      }

      const { password: _, ...userWithoutPassword } = foundUser
      setUser(userWithoutPassword)
      localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(userWithoutPassword))

      return userWithoutPassword
    } catch (error) {
      console.error("Login error:", error)
      throw error
    }
  }

  const register = async (name, email, password) => {
    if (email === ADMIN_EMAIL) {
      throw new Error("Cannot register with admin email. Please login instead.")
    }

    const users = JSON.parse(localStorage.getItem(USERS_KEY) || "[]")

    if (users.find((u) => u.email === email)) {
      throw new Error("User with this email already exists")
    }

    const newUser = {
      id: Date.now().toString(),
      name,
      email,
      password,
      role: "member",
    }

    users.push(newUser)
    localStorage.setItem(USERS_KEY, JSON.stringify(users))

    const newNotification = {
      id: Date.now().toString(),
      type: "new_member",
      message: `New member ${name} (${email}) has registered`,
      timestamp: new Date().toISOString(),
      read: false,
    }

    const currentNotifications = JSON.parse(localStorage.getItem(NOTIFICATIONS_KEY) || "[]")
    currentNotifications.push(newNotification)
    localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(currentNotifications))

    return { success: true, email }
  }

  const logout = () => {
    setUser(null)
    localStorage.removeItem(CURRENT_USER_KEY)
  }

  const updateProfile = (updates) => {
    if (!user) return

    if (updates.role && user.email !== ADMIN_EMAIL) {
      delete updates.role
    }
    if (updates.email === ADMIN_EMAIL && user.email !== ADMIN_EMAIL) {
      throw new Error("Cannot change email to admin email")
    }

    const updatedUser = { ...user, ...updates }
    if (updatedUser.email !== ADMIN_EMAIL) {
      updatedUser.role = "member"
    }

    setUser(updatedUser)
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(updatedUser))

    const users = JSON.parse(localStorage.getItem(USERS_KEY) || "[]")
    const userIndex = users.findIndex((u) => u.id === user.id)
    if (userIndex !== -1) {
      users[userIndex] = { ...users[userIndex], ...updates }
      if (users[userIndex].email !== ADMIN_EMAIL) {
        users[userIndex].role = "member"
      }
      localStorage.setItem(USERS_KEY, JSON.stringify(users))
    }
  }

  const getNotifications = () => {
    if (typeof window === "undefined") return []
    const stored = localStorage.getItem(NOTIFICATIONS_KEY)
    return stored ? JSON.parse(stored) : []
  }

  const markNotificationAsRead = (notificationId) => {
    const allNotifications = getNotifications()
    const updated = allNotifications.map((n) => (n.id === notificationId ? { ...n, read: true } : n))
    localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(updated))
    setNotifications(updated)
  }

  const clearNotifications = () => {
    localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify([]))
    setNotifications([])
  }

  const addTaskNotification = (assignedToName, taskTitle) => {
    const newNotification = {
      id: Date.now().toString(),
      type: "task_assigned",
      message: `You have been assigned a new task: "${taskTitle}"`,
      timestamp: new Date().toISOString(),
      read: false,
      assignedToName,
    }

    const currentNotifications = JSON.parse(localStorage.getItem(NOTIFICATIONS_KEY) || "[]")
    currentNotifications.push(newNotification)
    localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(currentNotifications))
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        register,
        logout,
        updateProfile,
        isLoading,
        notifications,
        getNotifications,
        markNotificationAsRead,
        clearNotifications,
        addTaskNotification,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
