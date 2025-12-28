"use client"

import { useTasks } from "@/lib/task-context"
import { useAuth } from "@/lib/auth-context"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { CheckCircle2, Circle, Clock, AlertCircle, Users, TrendingUp, Target, Award } from "lucide-react"

export function Dashboard() {
  const { tasks } = useTasks()
  const { user } = useAuth()

  if (!user) {
    return (
      <div className="flex h-full items-center justify-center">
        <Card className="max-w-md">
          <CardHeader>
            <CardTitle>Access Denied</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">Please log in to view the dashboard.</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (user.role === "admin") {
    return <AdminDashboard tasks={tasks} />
  }

  return <MemberDashboard tasks={tasks} userName={user.name || ""} />
}

function AdminDashboard({ tasks }) {
  const teamStats = {
    totalTasks: tasks.length,
    completed: tasks.filter((t) => t.status === "done").length,
    inProgress: tasks.filter((t) => t.status === "in-progress").length,
    review: tasks.filter((t) => t.status === "review").length,
    backlog: tasks.filter((t) => t.status === "backlog").length,
    overdue: tasks.filter((t) => new Date(t.dueDate) < new Date() && t.status !== "done").length,
  }

  const completionRate = tasks.length > 0 ? Math.round((teamStats.completed / tasks.length) * 100) : 0

  const priorityBreakdown = {
    high: tasks.filter((t) => t.priority === "high" && t.status !== "done").length,
    medium: tasks.filter((t) => t.priority === "medium" && t.status !== "done").length,
    low: tasks.filter((t) => t.priority === "low" && t.status !== "done").length,
  }

  const tasksByMember = tasks.reduce((acc, task) => {
    if (!acc[task.assignedTo]) {
      acc[task.assignedTo] = { total: 0, completed: 0, inProgress: 0 }
    }
    acc[task.assignedTo].total++
    if (task.status === "done") acc[task.assignedTo].completed++
    if (task.status === "in-progress") acc[task.assignedTo].inProgress++
    return acc
  }, {})

  const recentActivity = tasks
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
    .slice(0, 5)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="rounded-lg bg-primary/5 border border-primary/20 p-6">
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-2xl font-bold mb-2">Admin Dashboard</h2>
            <p className="text-muted-foreground">Manage team projects, track performance, and oversee all tasks</p>
          </div>
          <div className="rounded-full bg-primary/10 p-3">
            <Users className="h-6 w-6 text-primary" />
          </div>
        </div>
      </div>

      {/* Overview Stats */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="border-primary/30">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Projects</CardTitle>
            <Target className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{teamStats.totalTasks}</div>
            <p className="text-xs text-muted-foreground mt-1">Across all team members</p>
          </CardContent>
        </Card>

        <Card className="border-accent/30">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Completion Rate</CardTitle>
            <Award className="h-4 w-4 text-accent" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{completionRate}%</div>
            <p className="text-xs text-muted-foreground mt-1">{teamStats.completed} tasks completed</p>
          </CardContent>
        </Card>

        <Card className="border-chart-3/30">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Active Tasks</CardTitle>
            <TrendingUp className="h-4 w-4 text-chart-3" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{teamStats.inProgress}</div>
            <p className="text-xs text-muted-foreground mt-1">Currently being worked on</p>
          </CardContent>
        </Card>

        <Card className="border-destructive/30">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Overdue</CardTitle>
            <AlertCircle className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{teamStats.overdue}</div>
            <p className="text-xs text-muted-foreground mt-1">Require immediate attention</p>
          </CardContent>
        </Card>
      </div>

      {/* Team Performance & Priority Breakdown */}
      <div className="grid gap-4 md:grid-cols-2">
        {/* Team Member Performance */}
        <Card>
          <CardHeader>
            <CardTitle>Team Member Performance</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {Object.entries(tasksByMember).map(([member, stats]) => {
              const completion = stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0
              return (
                <div key={member} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">{member}</span>
                    <span className="text-sm text-muted-foreground">
                      {stats.completed}/{stats.total} tasks
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                      <div className="h-full bg-primary transition-all" style={{ width: `${completion}%` }} />
                    </div>
                    <span className="text-sm font-medium">{completion}%</span>
                  </div>
                  <div className="flex items-center gap-4 text-xs text-muted-foreground">
                    <span>{stats.inProgress} in progress</span>
                    <span>•</span>
                    <span>{stats.completed} completed</span>
                  </div>
                </div>
              )
            })}
          </CardContent>
        </Card>

        {/* Priority Distribution */}
        <Card>
          <CardHeader>
            <CardTitle>Active Tasks by Priority</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 rounded-lg bg-destructive/5 border border-destructive/20">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full bg-destructive/20 flex items-center justify-center">
                    <AlertCircle className="h-5 w-5 text-destructive" />
                  </div>
                  <div>
                    <p className="font-medium">High Priority</p>
                    <p className="text-xs text-muted-foreground">Urgent tasks</p>
                  </div>
                </div>
                <span className="text-2xl font-bold text-destructive">{priorityBreakdown.high}</span>
              </div>

              <div className="flex items-center justify-between p-3 rounded-lg bg-chart-3/5 border border-chart-3/20">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full bg-chart-3/20 flex items-center justify-center">
                    <Clock className="h-6 w-6 text-chart-3" />
                  </div>
                  <div>
                    <p className="font-medium">Medium Priority</p>
                    <p className="text-xs text-muted-foreground">Standard tasks</p>
                  </div>
                </div>
                <span className="text-2xl font-bold text-chart-3">{priorityBreakdown.medium}</span>
              </div>

              <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50 border border-border">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full bg-muted flex items-center justify-center">
                    <Circle className="h-5 w-5 text-muted-foreground" />
                  </div>
                  <div>
                    <p className="font-medium">Low Priority</p>
                    <p className="text-xs text-muted-foreground">Can wait</p>
                  </div>
                </div>
                <span className="text-2xl font-bold text-muted-foreground">{priorityBreakdown.low}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Task Status Overview & Recent Activity */}
      <div className="grid gap-4 md:grid-cols-2">
        {/* Status Breakdown */}
        <Card>
          <CardHeader>
            <CardTitle>Task Status Overview</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between p-2 rounded">
              <div className="flex items-center gap-2">
                <div className="h-3 w-3 rounded-full bg-muted-foreground" />
                <span className="text-sm font-medium">Backlog</span>
              </div>
              <span className="text-lg font-bold">{teamStats.backlog}</span>
            </div>
            <div className="flex items-center justify-between p-2 rounded bg-primary/5">
              <div className="flex items-center gap-2">
                <div className="h-3 w-3 rounded-full bg-primary" />
                <span className="text-sm font-medium">In Progress</span>
              </div>
              <span className="text-lg font-bold">{teamStats.inProgress}</span>
            </div>
            <div className="flex items-center justify-between p-2 rounded">
              <div className="flex items-center gap-2">
                <div className="h-3 w-3 rounded-full bg-chart-3" />
                <span className="text-sm font-medium">Review</span>
              </div>
              <span className="text-lg font-bold">{teamStats.review}</span>
            </div>
            <div className="flex items-center justify-between p-2 rounded bg-accent/5">
              <div className="flex items-center gap-2">
                <div className="h-3 w-3 rounded-full bg-accent" />
                <span className="text-sm font-medium">Done</span>
              </div>
              <span className="text-lg font-bold">{teamStats.completed}</span>
            </div>
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {recentActivity.length > 0 ? (
              recentActivity.map((task) => (
                <div key={task.id} className="flex items-start gap-3 border-l-2 border-primary pl-3 py-1">
                  <div className="flex-1 space-y-1">
                    <p className="text-sm font-medium leading-none">{task.title}</p>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <span className="capitalize">{task.status.replace("-", " ")}</span>
                      <span>•</span>
                      <span>{task.assignedTo}</span>
                    </div>
                  </div>
                  <div
                    className={`rounded-full px-2 py-1 text-xs font-medium whitespace-nowrap ${
                      task.priority === "high"
                        ? "bg-destructive/10 text-destructive"
                        : task.priority === "medium"
                          ? "bg-chart-3/10 text-chart-3"
                          : "bg-muted text-muted-foreground"
                    }`}
                  >
                    {task.priority}
                  </div>
                </div>
              ))
            ) : (
              <p className="text-sm text-muted-foreground text-center py-4">No tasks yet</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

function MemberDashboard({ tasks, userName }) {
  const myTasks = tasks.filter((t) => t.assignedTo === userName)

  const myStats = {
    total: myTasks.length,
    completed: myTasks.filter((t) => t.status === "done").length,
    inProgress: myTasks.filter((t) => t.status === "in-progress").length,
    review: myTasks.filter((t) => t.status === "review").length,
    backlog: myTasks.filter((t) => t.status === "backlog").length,
    overdue: myTasks.filter((t) => new Date(t.dueDate) < new Date() && t.status !== "done").length,
  }

  const completionRate = myStats.total > 0 ? Math.round((myStats.completed / myStats.total) * 100) : 0

  const priorityTasks = {
    high: myTasks.filter((t) => t.priority === "high" && t.status !== "done").length,
    medium: myTasks.filter((t) => t.priority === "medium" && t.status !== "done").length,
    low: myTasks.filter((t) => t.priority === "low" && t.status !== "done").length,
  }

  const upcomingTasks = myTasks
    .filter((t) => t.status !== "done")
    .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime())
    .slice(0, 5)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="rounded-lg bg-gradient-to-r from-primary/10 to-accent/10 border border-primary/20 p-6">
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-2xl font-bold mb-2">My Tasks Dashboard</h2>
            <p className="text-muted-foreground">Track your personal tasks and progress</p>
          </div>
          <div className="rounded-full bg-primary/20 p-3">
            <Target className="h-6 w-6 text-primary" />
          </div>
        </div>
      </div>

      {/* Personal Stats */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">My Tasks</CardTitle>
            <Circle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{myStats.total}</div>
            <p className="text-xs text-muted-foreground mt-1">Total assigned</p>
          </CardContent>
        </Card>

        <Card className="border-accent/30">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Completed</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-accent" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{myStats.completed}</div>
            <p className="text-xs text-muted-foreground mt-1">{completionRate}% completion rate</p>
          </CardContent>
        </Card>

        <Card className="border-primary/30">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">In Progress</CardTitle>
            <Clock className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{myStats.inProgress}</div>
            <p className="text-xs text-muted-foreground mt-1">Currently working on</p>
          </CardContent>
        </Card>

        <Card className="border-destructive/30">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Overdue</CardTitle>
            <AlertCircle className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{myStats.overdue}</div>
            <p className="text-xs text-muted-foreground mt-1">Need attention</p>
          </CardContent>
        </Card>
      </div>

      {/* My Progress & Priority Tasks */}
      <div className="grid gap-4 md:grid-cols-2">
        {/* Progress Visualization */}
        <Card>
          <CardHeader>
            <CardTitle>My Progress</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium">Overall Completion</span>
                <span className="text-muted-foreground">{completionRate}%</span>
              </div>
              <div className="h-4 bg-muted rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-primary to-accent transition-all"
                  style={{ width: `${completionRate}%` }}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2">
              <div className="p-3 rounded-lg bg-muted/50 border border-border">
                <p className="text-xs text-muted-foreground">Backlog</p>
                <p className="text-2xl font-bold mt-1">{myStats.backlog}</p>
              </div>
              <div className="p-3 rounded-lg bg-primary/5 border border-primary/20">
                <p className="text-xs text-muted-foreground">In Progress</p>
                <p className="text-2xl font-bold mt-1">{myStats.inProgress}</p>
              </div>
              <div className="p-3 rounded-lg bg-chart-3/5 border border-chart-3/20">
                <p className="text-xs text-muted-foreground">Review</p>
                <p className="text-2xl font-bold mt-1">{myStats.review}</p>
              </div>
              <div className="p-3 rounded-lg bg-accent/5 border border-accent/20">
                <p className="text-xs text-muted-foreground">Done</p>
                <p className="text-2xl font-bold mt-1">{myStats.completed}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Priority Tasks */}
        <Card>
          <CardHeader>
            <CardTitle>My Tasks by Priority</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between p-4 rounded-lg bg-destructive/5 border border-destructive/20">
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 rounded-full bg-destructive/20 flex items-center justify-center">
                  <AlertCircle className="h-6 w-6 text-destructive" />
                </div>
                <div>
                  <p className="font-semibold text-lg">{priorityTasks.high}</p>
                  <p className="text-sm text-muted-foreground">High Priority</p>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between p-4 rounded-lg bg-chart-3/5 border border-chart-3/20">
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 rounded-full bg-chart-3/20 flex items-center justify-center">
                  <Clock className="h-6 w-6 text-chart-3" />
                </div>
                <div>
                  <p className="font-semibold text-lg">{priorityTasks.medium}</p>
                  <p className="text-sm text-muted-foreground">Medium Priority</p>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between p-4 rounded-lg bg-muted/50 border border-border">
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center">
                  <Circle className="h-6 w-6 text-muted-foreground" />
                </div>
                <div>
                  <p className="font-semibold text-lg">{priorityTasks.low}</p>
                  <p className="text-sm text-muted-foreground">Low Priority</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Upcoming Tasks */}
      <Card>
        <CardHeader>
          <CardTitle>Upcoming Tasks</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {upcomingTasks.length > 0 ? (
            upcomingTasks.map((task) => {
              const daysUntilDue = Math.ceil(
                (new Date(task.dueDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24),
              )
              const isOverdue = daysUntilDue < 0

              return (
                <div
                  key={task.id}
                  className="flex items-start gap-3 p-3 rounded-lg border border-border hover:bg-muted/50 transition-colors"
                >
                  <div className="flex-1 space-y-1">
                    <p className="text-sm font-medium leading-none">{task.title}</p>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <span className="capitalize">{task.status.replace("-", " ")}</span>
                      <span>•</span>
                      <span className={isOverdue ? "text-destructive font-medium" : ""}>
                        {isOverdue ? `${Math.abs(daysUntilDue)} days overdue` : `Due in ${daysUntilDue} days`}
                      </span>
                    </div>
                  </div>
                  <div
                    className={`rounded-full px-2 py-1 text-xs font-medium whitespace-nowrap ${
                      task.priority === "high"
                        ? "bg-destructive/10 text-destructive"
                        : task.priority === "medium"
                          ? "bg-chart-3/10 text-chart-3"
                          : "bg-muted text-muted-foreground"
                    }`}
                  >
                    {task.priority}
                  </div>
                </div>
              )
            })
          ) : (
            <p className="text-sm text-muted-foreground text-center py-4">No upcoming tasks</p>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
