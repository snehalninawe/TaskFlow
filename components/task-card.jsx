"use client"

import { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Calendar, User, ArrowRight } from "lucide-react"
import { TaskDialog } from "@/components/task-dialog"
import { cn } from "@/lib/utils"

export function TaskCard({ task }) {
  const [dialogOpen, setDialogOpen] = useState(false)
  const [isDragging, setIsDragging] = useState(false)

  const handleDragStart = (e) => {
    e.dataTransfer.setData("taskId", task.id)
    setIsDragging(true)
  }

  const handleDragEnd = () => {
    setIsDragging(false)
  }

  const priorityColor = {
    low: "bg-muted/80 text-muted-foreground border-muted-foreground/20",
    medium: "bg-chart-3/20 text-chart-3 border-chart-3/30",
    high: "bg-destructive/20 text-destructive border-destructive/30",
  }

  const isOverdue = new Date(task.dueDate) < new Date() && task.status !== "done"

  return (
    <>
      <Card
        draggable
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
        onClick={() => setDialogOpen(true)}
        className={cn(
          "cursor-grab active:cursor-grabbing transition-all duration-200 group hover:shadow-lg hover:shadow-primary/10 border-border/50 bg-card/80 backdrop-blur-sm",
          isDragging ? "opacity-50 scale-95 rotate-2" : "hover:scale-[1.02] hover:-translate-y-0.5",
          isOverdue && "border-l-4 border-l-destructive",
        )}
      >
        <CardContent className="p-4 space-y-3">
          <div className="space-y-2.5">
            <div className="flex items-start justify-between gap-2">
              <h4 className="font-semibold leading-tight text-foreground group-hover:text-primary transition-colors flex-1">
                {task.title}
              </h4>
              <ArrowRight className="h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0" />
            </div>
            <p className="text-sm text-muted-foreground line-clamp-2 leading-relaxed">{task.description}</p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <Badge variant="secondary" className={cn("text-xs font-medium border", priorityColor[task.priority])}>
              {task.priority}
            </Badge>
            {isOverdue && (
              <Badge variant="destructive" className="text-xs font-medium animate-pulse">
                Overdue
              </Badge>
            )}
          </div>

          <div className="flex items-center justify-between text-xs pt-2 border-t border-border/50">
            <div className="flex items-center gap-1.5 text-muted-foreground">
              <User className="h-3.5 w-3.5" />
              <span className="truncate font-medium">{task.assignedTo}</span>
            </div>
            <div className="flex items-center gap-1.5 text-muted-foreground">
              <Calendar className="h-3.5 w-3.5" />
              <span className="font-medium">{new Date(task.dueDate).toLocaleDateString()}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      <TaskDialog open={dialogOpen} onOpenChange={setDialogOpen} task={task} />
    </>
  )
}
