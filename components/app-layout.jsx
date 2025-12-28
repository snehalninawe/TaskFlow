"use client"

import { useState, useEffect } from "react"
import { useAuth } from "@/lib/auth-context"
import { Button } from "@/components/ui/button"
import { TaskFlowIcon } from "@/components/taskflow-icon"
import {
  LayoutDashboard,
  Columns3,
  LogOut,
  Menu,
  X,
  Sparkles,
  Users,
  Activity,
  Settings,
  UserCircle2,
  Bell,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Dashboard } from "@/components/dashboard"
import { TaskBoard } from "@/components/task-board"
import { TeamManagement } from "@/components/team-management"
import { ActivityLog } from "@/components/activity-log"
import { ProjectSettings } from "@/components/project-settings"
import { ProfileSettings } from "@/components/profile-settings"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from "@/components/ui/dropdown-menu"
import { Badge } from "@/components/ui/badge"

export function AppLayout() {
  const { user, logout, getNotifications, markNotificationAsRead, clearNotifications } = useAuth()
  const [currentView, setCurrentView] = useState("dashboard")
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [notifications, setNotifications] = useState([])

  const isAdmin = user?.email === "admin@taskflow.com" && user?.role === "admin"
  const isMember = user?.role === "member" // Add member role check

  useEffect(() => {
    if (isAdmin || isMember) {
      const allNotifications = getNotifications()
      // Filter notifications to show only relevant ones
      const userNotifications = allNotifications.filter(
        (n) => n.type === "new_member" || (n.type === "task_assigned" && n.assignedToName === user?.name),
      )
      setNotifications(userNotifications)
    }
  }, [user, getNotifications, isAdmin, isMember])

  const unreadCount = notifications.filter((n) => !n.read).length

  const navigation = [
    { name: "Dashboard", icon: LayoutDashboard, view: "dashboard", roles: ["admin", "member"] },
    { name: "Task Board", icon: Columns3, view: "board", roles: ["admin", "member"] },
    { name: "Team Management", icon: Users, view: "team", roles: ["admin"] },
    { name: "Activity Log", icon: Activity, view: "activity", roles: ["admin"] },
    { name: "Settings", icon: Settings, view: "settings", roles: ["admin"] },
  ].filter((item) => {
    if (item.roles.includes("admin") && !item.roles.includes("member")) {
      return isAdmin
    }
    return item.roles.includes(user?.role || "member")
  })

  const handleNotificationClick = (notificationId) => {
    markNotificationAsRead(notificationId)
    const updated = notifications.map((n) => (n.id === notificationId ? { ...n, read: true } : n))
    setNotifications(updated)
  }

  const handleClearAll = () => {
    clearNotifications()
    setNotifications([])
  }

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      {/* Mobile sidebar backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-background/80 backdrop-blur-sm lg:hidden animate-fade-in"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 w-64 transform border-r border-border/50 bg-card/50 backdrop-blur-xl transition-transform duration-200 ease-in-out lg:relative lg:translate-x-0",
          sidebarOpen ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="flex h-full flex-col">
          <div className="flex h-16 items-center justify-between border-b border-border/50 px-6 bg-gradient-to-r from-card to-card/50">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-accent shadow-md shadow-primary/20">
                <TaskFlowIcon className="h-5 w-5 text-primary-foreground" />
              </div>
              <span className="text-lg font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                TaskFlow
              </span>
            </div>
            <Button variant="ghost" size="icon" className="lg:hidden" onClick={() => setSidebarOpen(false)}>
              <X className="h-5 w-5" />
            </Button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 space-y-1.5 p-4">
            {navigation.map((item) => {
              const Icon = item.icon
              return (
                <button
                  key={item.name}
                  onClick={() => {
                    setCurrentView(item.view)
                    setSidebarOpen(false)
                  }}
                  className={cn(
                    "group flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all duration-200",
                    currentView === item.view
                      ? "bg-gradient-to-r from-primary to-accent text-primary-foreground shadow-lg shadow-primary/20"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground",
                  )}
                >
                  <Icon
                    className={cn(
                      "h-5 w-5 transition-transform",
                      currentView === item.view && "scale-110",
                      currentView !== item.view && "group-hover:scale-110",
                    )}
                  />
                  {item.name}
                  {currentView === item.view && <Sparkles className="ml-auto h-3.5 w-3.5 animate-pulse" />}
                </button>
              )
            })}
          </nav>

          <div className="border-t border-border/50 p-4 bg-gradient-to-t from-muted/20 to-transparent">
            <button
              onClick={() => {
                setCurrentView("profile")
                setSidebarOpen(false)
              }}
              className={cn(
                "w-full mb-3 flex items-center gap-3 p-3 rounded-xl transition-all duration-200",
                currentView === "profile"
                  ? "bg-gradient-to-r from-primary to-accent shadow-lg shadow-primary/20"
                  : "bg-muted/50 hover:bg-muted hover:shadow-md",
              )}
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-primary to-accent text-sm font-bold text-primary-foreground shadow-md">
                {user?.name.charAt(0)}
              </div>
              <div className="flex-1 overflow-hidden text-left">
                <p
                  className={cn(
                    "truncate text-sm font-semibold",
                    currentView === "profile" ? "text-primary-foreground" : "",
                  )}
                >
                  {user?.name}
                </p>
                <p
                  className={cn(
                    "truncate text-xs capitalize flex items-center gap-1",
                    currentView === "profile" ? "text-primary-foreground/80" : "text-muted-foreground",
                  )}
                >
                  <span className="inline-block h-1.5 w-1.5 rounded-full bg-accent animate-pulse" />
                  {user?.role}
                </p>
              </div>
              <UserCircle2
                className={cn(
                  "h-5 w-5 transition-transform",
                  currentView === "profile" ? "text-primary-foreground scale-110" : "text-muted-foreground",
                )}
              />
            </button>
            <Button
              variant="outline"
              size="sm"
              className="w-full justify-start gap-2 bg-background/50 hover:bg-destructive/10 hover:text-destructive hover:border-destructive/30 transition-all"
              onClick={logout}
            >
              <LogOut className="h-4 w-4" />
              Logout
            </Button>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex flex-1 flex-col overflow-hidden">
        <header className="flex h-16 items-center justify-between border-b border-border/50 bg-card/50 backdrop-blur-xl px-4 lg:px-6 shadow-sm">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" className="lg:hidden" onClick={() => setSidebarOpen(true)}>
              <Menu className="h-5 w-5" />
            </Button>
            <h1 className="text-xl font-bold bg-gradient-to-r from-foreground to-muted-foreground bg-clip-text text-transparent">
              {currentView === "profile" ? "Profile Settings" : navigation.find((n) => n.view === currentView)?.name}
            </h1>
          </div>

          {(isAdmin || isMember) && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="relative">
                  <Bell className="h-5 w-5" />
                  {unreadCount > 0 && (
                    <Badge
                      variant="destructive"
                      className="absolute -top-1 -right-1 h-5 w-5 rounded-full p-0 flex items-center justify-center text-xs"
                    >
                      {unreadCount}
                    </Badge>
                  )}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-80">
                <DropdownMenuLabel className="flex items-center justify-between">
                  <span>Notifications</span>
                  {notifications.length > 0 && (
                    <Button variant="ghost" size="sm" className="h-6 text-xs" onClick={handleClearAll}>
                      Clear all
                    </Button>
                  )}
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                {notifications.length === 0 ? (
                  <div className="p-4 text-center text-sm text-muted-foreground">No notifications</div>
                ) : (
                  <div className="max-h-96 overflow-y-auto">
                    {notifications.map((notification) => (
                      <DropdownMenuItem
                        key={notification.id}
                        className="flex flex-col items-start gap-1 p-3 cursor-pointer"
                        onClick={() => handleNotificationClick(notification.id)}
                      >
                        <div className="flex items-center gap-2 w-full">
                          <div
                            className={cn(
                              "h-2 w-2 rounded-full",
                              notification.read ? "bg-muted" : "bg-primary animate-pulse",
                            )}
                          />
                          <span className={cn("text-sm flex-1", !notification.read && "font-semibold")}>
                            {notification.message}
                          </span>
                        </div>
                        <span className="text-xs text-muted-foreground pl-4">
                          {new Date(notification.timestamp).toLocaleString()}
                        </span>
                      </DropdownMenuItem>
                    ))}
                  </div>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </header>

        {/* Content */}
        <main className="flex-1 overflow-auto p-4 lg:p-6 bg-gradient-to-br from-background via-background to-muted/10">
          <div className="animate-fade-in">
            {currentView === "dashboard" && <Dashboard />}
            {currentView === "board" && <TaskBoard />}
            {currentView === "team" && isAdmin && <TeamManagement />}
            {currentView === "activity" && isAdmin && <ActivityLog />}
            {currentView === "settings" && isAdmin && <ProjectSettings />}
            {currentView === "profile" && <ProfileSettings />}
          </div>
        </main>
      </div>
    </div>
  )
}
