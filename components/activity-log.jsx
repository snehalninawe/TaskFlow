"use client"

import { useTasks } from "@/lib/task-context"
import { useAuth } from "@/lib/auth-context"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Activity, Plus, Edit, Trash2, CheckCircle2, MessageSquare, Clock, TrendingUp, AlertCircle } from "lucide-react"
import { useState } from "react"

const ActivityLog = () => {
  const { tasks } = useTasks()
  const { user } = useAuth()
  const [searchQuery, setSearchQuery] = useState("")
  const [filterType, setFilterType] = useState("all")

  if (!user) {
    return (
      <div className="flex h-full items-center justify-center">
        <Card className="max-w-md">
          <CardHeader>
            <CardTitle>Access Denied</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">Please log in to view the activity log.</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (user.role !== "admin") {
    return (
      <div className="flex h-full items-center justify-center">
        <Card className="max-w-md">
          <CardHeader>
            <CardTitle>Admin Only</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">Only administrators can view the activity log.</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  // Generate activity items from tasks
  const activities = tasks
    .flatMap((task) => {
      const items = [
        {
          id: `${task.id}-created`,
          type: "created",
          user: task.assignedTo,
          taskTitle: task.title,
          timestamp: task.createdAt,
        },
      ]

      if (task.status === "done") {
        items.push({
          id: `${task.id}-completed`,
          type: "completed",
          user: task.assignedTo,
          taskTitle: task.title,
          timestamp: task.updatedAt,
        })
      }

      if (task.comments && task.comments.length > 0) {
        task.comments.forEach((comment) => {
          items.push({
            id: comment.id,
            type: "commented",
            user: comment.author,
            taskTitle: task.title,
            timestamp: comment.createdAt,
            details: comment.content,
          })
        })
      }

      return items
    })
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())

  const filteredActivities = activities.filter((activity) => {
    const matchesSearch =
      activity.taskTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
      activity.user.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesFilter = filterType === "all" || activity.type === filterType
    return matchesSearch && matchesFilter
  })

  const getActivityIcon = (type) => {
    switch (type) {
      case "created":
        return <Plus className="h-4 w-4" />
      case "updated":
        return <Edit className="h-4 w-4" />
      case "deleted":
        return <Trash2 className="h-4 w-4" />
      case "commented":
        return <MessageSquare className="h-4 w-4" />
      case "completed":
        return <CheckCircle2 className="h-4 w-4" />
    }
  }

  const getActivityColor = (type) => {
    switch (type) {
      case "created":
        return "bg-primary/10 text-primary"
      case "updated":
        return "bg-chart-3/10 text-chart-3"
      case "deleted":
        return "bg-destructive/10 text-destructive"
      case "commented":
        return "bg-accent/10 text-accent"
      case "completed":
        return "bg-green-500/10 text-green-500"
    }
  }

  const getActivityText = (activity) => {
    switch (activity.type) {
      case "created":
        return "created task"
      case "updated":
        return "updated task"
      case "deleted":
        return "deleted task"
      case "commented":
        return "commented on"
      case "completed":
        return "completed task"
    }
  }

  const formatTime = (timestamp) => {
    const date = new Date(timestamp)
    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const diffMins = Math.floor(diffMs / 60000)
    const diffHours = Math.floor(diffMs / 3600000)
    const diffDays = Math.floor(diffMs / 86400000)

    if (diffMins < 60) return `${diffMins}m ago`
    if (diffHours < 24) return `${diffHours}h ago`
    if (diffDays < 7) return `${diffDays}d ago`
    return date.toLocaleDateString()
  }

  const activityStats = {
    total: activities.length,
    today: activities.filter((a) => {
      const activityDate = new Date(a.timestamp)
      const today = new Date()
      return activityDate.toDateString() === today.toDateString()
    }).length,
    thisWeek: activities.filter((a) => {
      const activityDate = new Date(a.timestamp)
      const weekAgo = new Date()
      weekAgo.setDate(weekAgo.getDate() - 7)
      return activityDate >= weekAgo
    }).length,
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold">Activity Log</h2>
        <p className="text-muted-foreground mt-1">Track all project activities and changes in real-time</p>
      </div>

      {/* Activity Stats */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="border-primary/30">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Activities</CardTitle>
            <Activity className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{activityStats.total}</div>
            <p className="text-xs text-muted-foreground mt-1">All time</p>
          </CardContent>
        </Card>

        <Card className="border-accent/30">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Today</CardTitle>
            <TrendingUp className="h-4 w-4 text-accent" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{activityStats.today}</div>
            <p className="text-xs text-muted-foreground mt-1">Last 24 hours</p>
          </CardContent>
        </Card>

        <Card className="border-chart-3/30">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">This Week</CardTitle>
            <Clock className="h-4 w-4 text-chart-3" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{activityStats.thisWeek}</div>
            <p className="text-xs text-muted-foreground mt-1">Last 7 days</p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle>Activity Timeline</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row gap-3 mb-6">
            <Input
              placeholder="Search activities..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="flex-1"
            />
            <Select value={filterType} onValueChange={setFilterType}>
              <SelectTrigger className="sm:w-48">
                <SelectValue placeholder="Filter by type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Activities</SelectItem>
                <SelectItem value="created">Created</SelectItem>
                <SelectItem value="updated">Updated</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="commented">Commented</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Activity List */}
          <div className="space-y-3">
            {filteredActivities.length > 0 ? (
              filteredActivities.map((activity) => (
                <div
                  key={activity.id}
                  className="flex items-start gap-4 p-4 rounded-lg border border-border hover:bg-muted/50 transition-colors"
                >
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-full ${getActivityColor(activity.type)}`}
                  >
                    {getActivityIcon(activity.type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm">
                      <span className="font-semibold">{activity.user}</span>{" "}
                      <span className="text-muted-foreground">{getActivityText(activity)}</span>{" "}
                      <span className="font-medium">{activity.taskTitle}</span>
                    </p>
                    {activity.details && (
                      <p className="text-sm text-muted-foreground mt-1 italic">"{activity.details}"</p>
                    )}
                    <p className="text-xs text-muted-foreground mt-1">{formatTime(activity.timestamp)}</p>
                  </div>
                  <Badge variant="outline" className="capitalize">
                    {activity.type}
                  </Badge>
                </div>
              ))
            ) : (
              <div className="text-center py-12">
                <AlertCircle className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
                <p className="text-muted-foreground">No activities found</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export { ActivityLog }
