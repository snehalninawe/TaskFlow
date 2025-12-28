"use client"

import type React from "react"

import { useTasks, type Task, type TaskStatus } from "@/lib/task-context"
import { TaskCard } from "@/components/task-card"

interface KanbanColumnProps {
  status: TaskStatus
  title: string
  tasks: Task[]
}

export function KanbanColumn({ status, title, tasks }: KanbanColumnProps) {
  const { updateTask } = useTasks()

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    const taskId = e.dataTransfer.getData("taskId")
    if (taskId) {
      updateTask(taskId, { status })
    }
  }

  return (
    <div
      className="flex min-w-[300px] flex-1 flex-col rounded-lg border border-border bg-card"
      onDragOver={handleDragOver}
      onDrop={handleDrop}
    >
      <div className="border-b border-border px-4 py-3">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold">{title}</h3>
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-muted text-xs font-medium">
            {tasks.length}
          </span>
        </div>
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto p-4">
        {tasks.map((task) => (
          <TaskCard key={task.id} task={task} />
        ))}
        {tasks.length === 0 && (
          <div className="flex h-32 items-center justify-center rounded-lg border-2 border-dashed border-border">
            <p className="text-sm text-muted-foreground">No tasks</p>
          </div>
        )}
      </div>
    </div>
  )
}
