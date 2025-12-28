"use client"

import { useState } from "react"
import { useTasks } from "@/lib/task-context"
import { useAuth } from "@/lib/auth-context"
import { KanbanColumn } from "@/components/kanban-column"
import { TaskDialog } from "@/components/task-dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Plus, Search, X, ShieldAlert } from "lucide-react"

const COLUMNS = [
  { status: "backlog", title: "Backlog" },
  { status: "in-progress", title: "In Progress" },
  { status: "review", title: "Review" },
  { status: "done", title: "Done" },
]

const TEAM_MEMBERS = ["All Members", "Admin User", "John Smith", "Sarah Johnson"]

export function KanbanBoard() {
  const { tasks, getTasksByStatus } = useTasks()
  const { user } = useAuth()
  const [dialogOpen, setDialogOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [priorityFilter, setPriorityFilter] = useState("all")
  const [assigneeFilter, setAssigneeFilter] = useState("All Members")

  if (!user) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="max-w-md p-6 rounded-lg border border-border bg-card">
          <h3 className="text-lg font-semibold mb-2">Access Denied</h3>
          <p className="text-muted-foreground">Please log in to view the kanban board.</p>
        </div>
      </div>
    )
  }

  const filterTasks = (columnTasks) => {
    const filtered = user.role === "admin" ? columnTasks : columnTasks.filter((task) => task.assignedTo === user.name)

    return filtered.filter((task) => {
      const matchesSearch =
        searchQuery === "" ||
        task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        task.description.toLowerCase().includes(searchQuery.toLowerCase())

      const matchesPriority = priorityFilter === "all" || task.priority === priorityFilter

      const matchesAssignee =
        user.role === "admin" ? assigneeFilter === "All Members" || task.assignedTo === assigneeFilter : true

      return matchesSearch && matchesPriority && matchesAssignee
    })
  }

  const clearFilters = () => {
    setSearchQuery("")
    setPriorityFilter("all")
    setAssigneeFilter("All Members")
  }

  const hasActiveFilters = searchQuery !== "" || priorityFilter !== "all" || assigneeFilter !== "All Members"

  return (
    <div className="flex h-full flex-col">
      <div className="mb-6 rounded-2xl bg-gradient-to-r from-primary/10 via-accent/10 to-primary/5 border border-primary/20 p-6 shadow-lg backdrop-blur-sm">
        <div className="flex items-center justify-between">
          <div className="space-y-1.5">
            <h2 className="text-2xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
              {user.role === "admin" ? "Team Project Board" : "My Tasks"}
            </h2>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {user.role === "admin" ? "Manage all team tasks across projects" : "View and manage your assigned tasks"}
            </p>
          </div>
          {user.role === "admin" && (
            <Button
              onClick={() => setDialogOpen(true)}
              className="gap-2 shadow-lg shadow-primary/20 bg-gradient-to-r from-primary to-accent hover:opacity-90"
            >
              <Plus className="h-4 w-4" />
              New Task
            </Button>
          )}
        </div>
      </div>

      {user.role === "member" && (
        <div className="mb-4 rounded-xl bg-accent/5 border border-accent/30 p-4 flex items-start gap-3 shadow-sm backdrop-blur-sm">
          <ShieldAlert className="h-5 w-5 text-accent flex-shrink-0 mt-0.5" />
          <div className="text-sm space-y-1">
            <p className="font-semibold text-accent">Member View</p>
            <p className="text-muted-foreground leading-relaxed">
              You can view and update status of your assigned tasks. Contact an admin to create new tasks.
            </p>
          </div>
        </div>
      )}

      <div className="mb-4 space-y-3">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search tasks..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
            />
          </div>

          <Select value={priorityFilter} onValueChange={(v) => setPriorityFilter(v)}>
            <SelectTrigger className="w-full sm:w-[140px]">
              <SelectValue placeholder="Priority" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Priorities</SelectItem>
              <SelectItem value="high">High</SelectItem>
              <SelectItem value="medium">Medium</SelectItem>
              <SelectItem value="low">Low</SelectItem>
            </SelectContent>
          </Select>

          {user.role === "admin" && (
            <Select value={assigneeFilter} onValueChange={setAssigneeFilter}>
              <SelectTrigger className="w-full sm:w-[160px]">
                <SelectValue placeholder="Assignee" />
              </SelectTrigger>
              <SelectContent>
                {TEAM_MEMBERS.map((member) => (
                  <SelectItem key={member} value={member}>
                    {member}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}

          {hasActiveFilters && (
            <Button variant="outline" size="icon" onClick={clearFilters} title="Clear filters">
              <X className="h-4 w-4" />
            </Button>
          )}
        </div>

        {hasActiveFilters && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <span>Active filters:</span>
            {searchQuery && <span className="rounded-md bg-muted px-2 py-1">Search: {searchQuery}</span>}
            {priorityFilter !== "all" && (
              <span className="rounded-md bg-muted px-2 py-1 capitalize">Priority: {priorityFilter}</span>
            )}
            {assigneeFilter !== "All Members" && user.role === "admin" && (
              <span className="rounded-md bg-muted px-2 py-1">Assignee: {assigneeFilter}</span>
            )}
          </div>
        )}
      </div>

      <div className="flex flex-1 gap-4 overflow-x-auto pb-4">
        {COLUMNS.map((column) => (
          <KanbanColumn
            key={column.status}
            status={column.status}
            title={column.title}
            tasks={filterTasks(getTasksByStatus(column.status))}
          />
        ))}
      </div>

      {user.role === "admin" && <TaskDialog open={dialogOpen} onOpenChange={setDialogOpen} />}
    </div>
  )
}
