"use client"

import { createContext, useContext, useState, useEffect } from "react"

const TaskContext = createContext(undefined)

const INITIAL_TASKS = [
  {
    id: "1",
    title: "Design new landing page",
    description: "Create wireframes and mockups for the new landing page",
    status: "in-progress",
    priority: "high",
    dueDate: "2025-01-15",
    assignedTo: "John Smith",
    createdAt: "2025-01-01",
    updatedAt: "2025-01-05",
    comments: [],
  },
  {
    id: "2",
    title: "Implement authentication",
    description: "Add user authentication with JWT tokens",
    status: "review",
    priority: "high",
    dueDate: "2025-01-12",
    assignedTo: "Sarah Johnson",
    createdAt: "2025-01-02",
    updatedAt: "2025-01-08",
    comments: [],
  },
  {
    id: "3",
    title: "Setup CI/CD pipeline",
    description: "Configure GitHub Actions for automated testing and deployment",
    status: "backlog",
    priority: "medium",
    dueDate: "2025-01-20",
    assignedTo: "Admin User",
    createdAt: "2025-01-03",
    updatedAt: "2025-01-03",
    comments: [],
  },
  {
    id: "4",
    title: "Write API documentation",
    description: "Document all REST API endpoints with examples",
    status: "done",
    priority: "low",
    dueDate: "2025-01-10",
    assignedTo: "John Smith",
    createdAt: "2024-12-28",
    updatedAt: "2025-01-09",
    comments: [],
  },
  {
    id: "5",
    title: "Optimize database queries",
    description: "Improve performance of slow database queries",
    status: "backlog",
    priority: "medium",
    dueDate: "2025-01-25",
    assignedTo: "Sarah Johnson",
    createdAt: "2025-01-04",
    updatedAt: "2025-01-04",
    comments: [],
  },
]

export function TaskProvider({ children }) {
  const [tasks, setTasks] = useState([])

  useEffect(() => {
    const storedTasks = localStorage.getItem("taskflow_tasks")
    if (storedTasks) {
      setTasks(JSON.parse(storedTasks))
    } else {
      setTasks(INITIAL_TASKS)
    }
  }, [])

  useEffect(() => {
    if (tasks.length > 0) {
      localStorage.setItem("taskflow_tasks", JSON.stringify(tasks))
    }
  }, [tasks])

  const addTask = (task, onTaskAssigned) => {
    const newTask = {
      ...task,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      comments: [],
    }
    setTasks((prev) => [...prev, newTask])

    // Trigger notification if task is assigned to someone
    if (task.assignedTo && onTaskAssigned) {
      onTaskAssigned(task.assignedTo, task.title)
    }
  }

  const updateTask = (id, updates, onTaskAssigned) => {
    setTasks((prev) => {
      const updated = prev.map((task) => {
        if (task.id === id) {
          const oldTask = task
          const newTask = { ...task, ...updates, updatedAt: new Date().toISOString() }

          // Notify if assignee changed to a different person
          if (updates.assignedTo && updates.assignedTo !== oldTask.assignedTo && onTaskAssigned) {
            onTaskAssigned(updates.assignedTo, newTask.title)
          }

          return newTask
        }
        return task
      })
      return updated
    })
  }

  const deleteTask = (id) => {
    setTasks((prev) => prev.filter((task) => task.id !== id))
  }

  const getTasksByStatus = (status) => {
    return tasks.filter((task) => task.status === status)
  }

  const addComment = (taskId, author, content) => {
    const newComment = {
      id: Date.now().toString(),
      taskId,
      author,
      content,
      createdAt: new Date().toISOString(),
    }

    setTasks((prev) =>
      prev.map((task) =>
        task.id === taskId
          ? {
              ...task,
              comments: [...(task.comments || []), newComment],
              updatedAt: new Date().toISOString(),
            }
          : task,
      ),
    )
  }

  const getTaskComments = (taskId) => {
    const task = tasks.find((t) => t.id === taskId)
    return task?.comments || []
  }

  return (
    <TaskContext.Provider
      value={{ tasks, addTask, updateTask, deleteTask, getTasksByStatus, addComment, getTaskComments }}
    >
      {children}
    </TaskContext.Provider>
  )
}

export function useTasks() {
  const context = useContext(TaskContext)
  if (context === undefined) {
    throw new Error("useTasks must be used within a TaskProvider")
  }
  return context
}
