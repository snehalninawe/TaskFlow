"use client"

import { useState, useEffect } from "react"
import { useTasks } from "@/lib/task-context"
import { useAuth } from "@/lib/auth-context"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Users, UserPlus, Mail, Shield, Trash2 } from "lucide-react"

export function TeamManagement() {
  const { tasks } = useTasks()
  const { user } = useAuth()
  const [members, setMembers] = useState([])
  const [isAddingMember, setIsAddingMember] = useState(false)
  const [newMember, setNewMember] = useState({ name: "", email: "", role: "member", password: "" })

  useEffect(() => {
    const usersData = localStorage.getItem("taskflow_users")
    if (usersData) {
      const users = JSON.parse(usersData)
      const membersWithStats = users.map((u) => ({
        id: u.id,
        name: u.name,
        email: u.email,
        role: u.role,
        tasksAssigned: tasks.filter((t) => t.assignedTo === u.name).length,
        tasksCompleted: tasks.filter((t) => t.assignedTo === u.name && t.status === "done").length,
        joinedDate: u.joinedDate || "2024-01-01",
      }))
      setMembers(membersWithStats)
    }
  }, [tasks])

  const handleAddMember = () => {
    if (newMember.name && newMember.email && newMember.password) {
      const users = JSON.parse(localStorage.getItem("taskflow_users") || "[]")
      const member = {
        id: Date.now().toString(),
        name: newMember.name,
        email: newMember.email,
        password: newMember.password,
        role: newMember.role,
        joinedDate: new Date().toISOString().split("T")[0],
      }

      users.push(member)
      localStorage.setItem("taskflow_users", JSON.stringify(users))

      setMembers([
        ...members,
        {
          ...member,
          tasksAssigned: 0,
          tasksCompleted: 0,
        },
      ])
      setNewMember({ name: "", email: "", role: "member", password: "" })
      setIsAddingMember(false)
    }
  }

  const handleRemoveMember = (id) => {
    const users = JSON.parse(localStorage.getItem("taskflow_users") || "[]")
    const updatedUsers = users.filter((u) => u.id !== id)
    localStorage.setItem("taskflow_users", JSON.stringify(updatedUsers))

    setMembers(members.filter((m) => m.id !== id))
  }

  const handleRoleChange = (id, newRole) => {
    const users = JSON.parse(localStorage.getItem("taskflow_users") || "[]")
    const updatedUsers = users.map((u) => (u.id === id ? { ...u, role: newRole } : u))
    localStorage.setItem("taskflow_users", JSON.stringify(updatedUsers))

    setMembers(members.map((m) => (m.id === id ? { ...m, role: newRole } : m)))
  }

  if (!user) {
    return (
      <div className="flex h-full items-center justify-center">
        <Card className="max-w-md">
          <CardHeader>
            <CardTitle>Access Denied</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">Please log in to view team management.</p>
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
            <p className="text-muted-foreground">Only administrators can manage team members.</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Team Management</h2>
          <p className="text-muted-foreground mt-1">Manage team members, roles, and permissions</p>
        </div>
        <Dialog open={isAddingMember} onOpenChange={setIsAddingMember}>
          <DialogTrigger asChild>
            <Button className="gap-2 bg-gradient-to-r from-primary to-accent hover:opacity-90">
              <UserPlus className="h-4 w-4" />
              Add Member
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add New Team Member</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 pt-4">
              <div className="space-y-2">
                <Label htmlFor="name">Name</Label>
                <Input
                  id="name"
                  placeholder="Enter member name"
                  value={newMember.name}
                  onChange={(e) => setNewMember({ ...newMember, name: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="member@taskflow.com"
                  value={newMember.email}
                  onChange={(e) => setNewMember({ ...newMember, email: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="Enter password"
                  value={newMember.password}
                  onChange={(e) => setNewMember({ ...newMember, password: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="role">Role</Label>
                <Select value={newMember.role} onValueChange={(value) => setNewMember({ ...newMember, role: value })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="member">Member</SelectItem>
                    <SelectItem value="admin">Admin</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button onClick={handleAddMember} className="w-full">
                Add Member
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Team Overview */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="border-primary/30">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Members</CardTitle>
            <Users className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{members.length}</div>
            <p className="text-xs text-muted-foreground mt-1">Active team members</p>
          </CardContent>
        </Card>

        <Card className="border-accent/30">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Admins</CardTitle>
            <Shield className="h-4 w-4 text-accent" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{members.filter((m) => m.role === "admin").length}</div>
            <p className="text-xs text-muted-foreground mt-1">With full permissions</p>
          </CardContent>
        </Card>

        <Card className="border-chart-3/30">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Members</CardTitle>
            <Users className="h-4 w-4 text-chart-3" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{members.filter((m) => m.role === "member").length}</div>
            <p className="text-xs text-muted-foreground mt-1">Standard access</p>
          </CardContent>
        </Card>
      </div>

      {/* Team Members List */}
      <Card>
        <CardHeader>
          <CardTitle>Team Members</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {members.map((member) => {
              const completionRate =
                member.tasksAssigned > 0 ? Math.round((member.tasksCompleted / member.tasksAssigned) * 100) : 0

              return (
                <div
                  key={member.id}
                  className="flex items-center justify-between p-4 rounded-lg border border-border hover:bg-muted/50 transition-colors"
                >
                  <div className="flex items-center gap-4 flex-1">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-primary to-accent text-lg font-bold text-primary-foreground shadow-md">
                      {member.name.charAt(0)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="font-semibold truncate">{member.name}</p>
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${
                            member.role === "admin" ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"
                          }`}
                        >
                          {member.role === "admin" && <Shield className="h-3 w-3" />}
                          {member.role}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 mt-1">
                        <Mail className="h-3 w-3 text-muted-foreground" />
                        <p className="text-sm text-muted-foreground truncate">{member.email}</p>
                      </div>
                      <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                        <span>{member.tasksAssigned} tasks assigned</span>
                        <span>•</span>
                        <span>{member.tasksCompleted} completed</span>
                        <span>•</span>
                        <span>{completionRate}% completion</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Select value={member.role} onValueChange={(value) => handleRoleChange(member.id, value)}>
                      <SelectTrigger className="w-32">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="member">Member</SelectItem>
                        <SelectItem value="admin">Admin</SelectItem>
                      </SelectContent>
                    </Select>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleRemoveMember(member.id)}
                      className="hover:bg-destructive/10 hover:text-destructive"
                      disabled={member.id === user.id}
                      title={member.id === user.id ? "Cannot remove yourself" : "Remove member"}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              )
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
