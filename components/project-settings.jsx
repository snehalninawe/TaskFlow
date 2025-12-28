"use client"

import { useState, useEffect } from "react"
import { useAuth } from "@/lib/auth-context"
import { useToast } from "@/hooks/use-toast"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Settings, Save, Bell, Shield, Database } from "lucide-react"

export function ProjectSettings() {
  const { user } = useAuth()
  const { toast } = useToast()
  const [projectSettings, setProjectSettings] = useState({
    projectName: "TaskFlow Project",
    projectDescription: "Manage tasks and collaborate with your team",
    defaultView: "task-board",
    autoAssign: false,
    emailNotifications: true,
    slackIntegration: false,
    taskPrefix: "TASK",
    dueReminder: "1day",
  })

  useEffect(() => {
    const savedSettings = localStorage.getItem("taskflow_settings")
    if (savedSettings) {
      setProjectSettings(JSON.parse(savedSettings))
    }
  }, [])

  if (!user) {
    return (
      <div className="flex h-full items-center justify-center">
        <Card className="max-w-md">
          <CardHeader>
            <CardTitle>Access Denied</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">Please log in to view project settings.</p>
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
            <p className="text-muted-foreground">Only administrators can modify project settings.</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  const handleSave = () => {
    localStorage.setItem("taskflow_settings", JSON.parse(projectSettings))
    alert("✓ Changes are done")
    toast({
      title: "Success",
      description: "Changes are done",
    })
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold">Project Settings</h2>
        <p className="text-muted-foreground mt-1">Configure your project preferences and integrations</p>
      </div>

      {/* General Settings */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Settings className="h-5 w-5 text-primary" />
            <CardTitle>General Settings</CardTitle>
          </div>
          <CardDescription>Basic project configuration and details</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="projectName">Project Name</Label>
            <Input
              id="projectName"
              value={projectSettings.projectName}
              onChange={(e) => setProjectSettings({ ...projectSettings, projectName: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="projectDescription">Project Description</Label>
            <Textarea
              id="projectDescription"
              value={projectSettings.projectDescription}
              onChange={(e) => setProjectSettings({ ...projectSettings, projectDescription: e.target.value })}
              rows={3}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="defaultView">Default View</Label>
            <Select
              value={projectSettings.defaultView}
              onValueChange={(value) => setProjectSettings({ ...projectSettings, defaultView: value })}
            >
              <SelectTrigger id="defaultView">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="dashboard">Dashboard</SelectItem>
                <SelectItem value="task-board">Task Board</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="taskPrefix">Task ID Prefix</Label>
            <Input
              id="taskPrefix"
              value={projectSettings.taskPrefix}
              onChange={(e) => setProjectSettings({ ...projectSettings, taskPrefix: e.target.value })}
              placeholder="e.g., TASK, PROJ"
            />
          </div>
        </CardContent>
      </Card>

      {/* Notifications */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Bell className="h-5 w-5 text-accent" />
            <CardTitle>Notifications</CardTitle>
          </div>
          <CardDescription>Manage how you receive updates and alerts</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="emailNotifications">Email Notifications</Label>
              <p className="text-sm text-muted-foreground">Receive email updates for task changes</p>
            </div>
            <Switch
              id="emailNotifications"
              checked={projectSettings.emailNotifications}
              onCheckedChange={(checked) => setProjectSettings({ ...projectSettings, emailNotifications: checked })}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="dueReminder">Due Date Reminders</Label>
            <Select
              value={projectSettings.dueReminder}
              onValueChange={(value) => setProjectSettings({ ...projectSettings, dueReminder: value })}
            >
              <SelectTrigger id="dueReminder">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">No Reminders</SelectItem>
                <SelectItem value="1day">1 Day Before</SelectItem>
                <SelectItem value="3days">3 Days Before</SelectItem>
                <SelectItem value="1week">1 Week Before</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Task Management */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Database className="h-5 w-5 text-chart-3" />
            <CardTitle>Task Management</CardTitle>
          </div>
          <CardDescription>Configure task automation and workflows</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="autoAssign">Auto-assign Tasks</Label>
              <p className="text-sm text-muted-foreground">Automatically assign tasks to available team members</p>
            </div>
            <Switch
              id="autoAssign"
              checked={projectSettings.autoAssign}
              onCheckedChange={(checked) => setProjectSettings({ ...projectSettings, autoAssign: checked })}
            />
          </div>
        </CardContent>
      </Card>

      {/* Integrations */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-primary" />
            <CardTitle>Integrations</CardTitle>
          </div>
          <CardDescription>Connect with external tools and services</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between p-4 rounded-lg border border-border">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <Bell className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="font-medium">Slack Integration</p>
                <p className="text-sm text-muted-foreground">Send notifications to Slack channels</p>
              </div>
            </div>
            <Switch
              checked={projectSettings.slackIntegration}
              onCheckedChange={(checked) => setProjectSettings({ ...projectSettings, slackIntegration: checked })}
            />
          </div>
        </CardContent>
      </Card>

      {/* Save Button */}
      <div className="flex justify-end">
        <Button onClick={handleSave} className="gap-2 bg-gradient-to-r from-primary to-accent hover:opacity-90">
          <Save className="h-4 w-4" />
          Save Settings
        </Button>
      </div>
    </div>
  )
}
