"use client"

import { useState, useEffect } from "react"
import { useTasks } from "@/lib/task-context"
import { useAuth } from "@/lib/auth-context"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useToast } from "@/hooks/use-toast"
import { Trash2, Lock } from "lucide-react"

export function TaskDialog({ open, onOpenChange, task }) {
  const { addTask, updateTask, deleteTask } = useTasks()
  const { user, addTaskNotification } = useAuth() // Get addTaskNotification function
  const { toast } = useToast()

  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [status, setStatus] = useState("backlog")
  const [priority, setPriority] = useState("medium")
  const [dueDate, setDueDate] = useState("")
  const [assignedTo, setAssignedTo] = useState("")
  const [teamMembers, setTeamMembers] = useState([])

  const isAdmin = user?.role === "admin"
  const canEdit = isAdmin || (task && task.assignedTo === user?.name)
  const canFullEdit = isAdmin

  useEffect(() => {
    if (typeof window !== "undefined") {
      const usersData = localStorage.getItem("taskflow_users")
      if (usersData) {
        const users = JSON.parse(usersData)
        // Extract member names for the dropdown
        const memberNames = users.map((u) => u.name)
        setTeamMembers(memberNames)
      }
    }
  }, [open])

  useEffect(() => {
    if (task) {
      setTitle(task.title)
      setDescription(task.description)
      setStatus(task.status)
      setPriority(task.priority)
      setDueDate(task.dueDate)
      setAssignedTo(task.assignedTo)
    } else {
      // Reset form for new task
      setTitle("")
      setDescription("")
      setStatus("backlog")
      setPriority("medium")
      setDueDate("")
      setAssignedTo(user?.name || "")
    }
  }, [task, open, user])

  const handleSubmit = (e) => {
    e.preventDefault()

    if (!canEdit) {
      toast({
        title: "Permission denied",
        description: "You can only edit your own tasks.",
        variant: "destructive",
      })
      return
    }

    if (task) {
      if (isAdmin) {
        const oldAssignedTo = task.assignedTo
        updateTask(
          task.id,
          { title, description, status, priority, dueDate, assignedTo },
          (assignedToName, taskTitle) => {
            // Only notify if assigning to a new person and it's not admin
            if (assignedToName !== "Admin User" && assignedToName !== oldAssignedTo) {
              addTaskNotification(assignedToName, taskTitle)
            }
          },
        )
      } else {
        // Members can only update status
        updateTask(task.id, { status })
      }
      toast({
        title: "Task updated",
        description: "Your task has been updated successfully.",
      })
    } else {
      addTask({ title, description, status, priority, dueDate, assignedTo }, (assignedToName, taskTitle) => {
        // Notify if assigning to someone and it's not admin
        if (assignedToName && assignedToName !== "Admin User") {
          addTaskNotification(assignedToName, taskTitle)
        }
      })
      toast({
        title: "Task created",
        description: "Your new task has been created successfully.",
      })
    }

    onOpenChange(false)
  }

  const handleDelete = () => {
    if (!isAdmin) {
      toast({
        title: "Permission denied",
        description: "Only admins can delete tasks.",
        variant: "destructive",
      })
      return
    }

    if (task) {
      deleteTask(task.id)
      toast({
        title: "Task deleted",
        description: "Your task has been deleted successfully.",
      })
      onOpenChange(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>{task ? "Edit Task" : "Create New Task"}</DialogTitle>
          <DialogDescription>
            {task
              ? isAdmin
                ? "Update the task details below."
                : "You can update the task status below."
              : "Fill in the details for your new task."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {task && !isAdmin && (
            <div className="rounded-lg bg-muted border border-border p-3 flex items-start gap-2">
              <Lock className="h-4 w-4 text-muted-foreground flex-shrink-0 mt-0.5" />
              <p className="text-sm text-muted-foreground">
                You can only update the status of your tasks. Other fields are read-only.
              </p>
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="title">Title</Label>
            <Input
              id="title"
              placeholder="Enter task title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              disabled={!canFullEdit && !!task}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              placeholder="Enter task description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              disabled={!canFullEdit && !!task}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="status">Status</Label>
              <Select value={status} onValueChange={(v) => setStatus(v)}>
                <SelectTrigger id="status">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="backlog">Backlog</SelectItem>
                  <SelectItem value="in-progress">In Progress</SelectItem>
                  <SelectItem value="review">Review</SelectItem>
                  <SelectItem value="done">Done</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="priority">Priority</Label>
              <Select value={priority} onValueChange={(v) => setPriority(v)} disabled={!canFullEdit && !!task}>
                <SelectTrigger id="priority">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">Low</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="dueDate">Due Date</Label>
              <Input
                id="dueDate"
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                disabled={!canFullEdit && !!task}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="assignedTo">Assigned To</Label>
              <Select value={assignedTo} onValueChange={setAssignedTo} disabled={!canFullEdit && !!task}>
                <SelectTrigger id="assignedTo">
                  <SelectValue placeholder="Select a member" />
                </SelectTrigger>
                <SelectContent>
                  {teamMembers.length > 0 ? (
                    teamMembers.map((member) => (
                      <SelectItem key={member} value={member}>
                        {member}
                      </SelectItem>
                    ))
                  ) : (
                    <SelectItem value="no-members" disabled>
                      No members available
                    </SelectItem>
                  )}
                </SelectContent>
              </Select>
            </div>
          </div>

          <DialogFooter className="gap-2 sm:gap-0">
            {task && isAdmin && (
              <Button type="button" variant="destructive" size="icon" onClick={handleDelete} className="mr-auto">
                <Trash2 className="h-4 w-4" />
              </Button>
            )}
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit">{task ? "Update" : "Create"} Task</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
