import { useMutation, useQueryClient } from '@tanstack/react-query';
import { taskApi } from '@/lib/api';
import type { Task, Subtask } from '@/types';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import {
  Calendar,
  Clock,
  Edit,
  Trash2,
  CheckCircle2,
  Circle,
  AlertTriangle,
} from 'lucide-react';
import { cn, formatDate, isOverdue, getInitials } from '@/lib/utils';

interface TaskCardProps {
  task: Task;
  onEdit: (task: Task) => void;
}

export function TaskCard({ task, onEdit }: TaskCardProps) {
  const queryClient = useQueryClient();

  const deleteMutation = useMutation({
    mutationFn: () => taskApi.delete(task.id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
    },
  });

  const toggleSubtaskMutation = useMutation({
    mutationFn: (subtaskId: number) =>
      taskApi.toggleSubtask(task.id, subtaskId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
    },
  });

  const completedSubtasks = task.subtasks?.filter((s) => s.completed).length ?? 0;
  const totalSubtasks = task.subtasks?.length ?? 0;
  const taskIsOverdue = isOverdue(task.dueDate) && task.status !== 'done';

  const getStatusVariant = (status: string) => {
    switch (status) {
      case 'todo':
        return 'todo';
      case 'in-progress':
        return 'inProgress';
      case 'done':
        return 'done';
      default:
        return 'secondary';
    }
  };

  const getPriorityVariant = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'high';
      case 'medium':
        return 'medium';
      case 'low':
        return 'low';
      default:
        return 'secondary';
    }
  };

  return (
    <Card
      className={cn(
        'group cursor-pointer transition-all duration-200',
        taskIsOverdue && 'border-rose-500/50 bg-rose-50/50 dark:bg-rose-950/10'
      )}
      onClick={() => onEdit(task)}
    >
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap mb-2">
              <Badge variant={getStatusVariant(task.status) as "todo" | "inProgress" | "done"}>
                {task.status === 'in-progress' ? 'In Progress' : task.status.charAt(0).toUpperCase() + task.status.slice(1)}
              </Badge>
              <Badge variant={getPriorityVariant(task.priority) as "low" | "medium" | "high"}>
                {task.priority.charAt(0).toUpperCase() + task.priority.slice(1)}
              </Badge>
              {taskIsOverdue && (
                <Badge variant="destructive" className="flex items-center gap-1">
                  <AlertTriangle className="h-3 w-3" />
                  Overdue
                </Badge>
              )}
            </div>
            <h3 className="font-semibold text-base leading-tight line-clamp-2">
              {task.title}
            </h3>
          </div>
          <div
            className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity"
            onClick={(e) => e.stopPropagation()}
          >
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={() => onEdit(task)}
            >
              <Edit className="h-4 w-4" />
            </Button>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-destructive hover:text-destructive"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Delete Task</AlertDialogTitle>
                  <AlertDialogDescription>
                    Are you sure you want to delete "{task.title}"? This action
                    cannot be undone.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={() => deleteMutation.mutate()}
                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                  >
                    Delete
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        {task.description && (
          <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
            {task.description}
          </p>
        )}

        <div className="flex items-center gap-4 text-sm text-muted-foreground mb-3">
          {task.startDate && (
            <div className="flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5" />
              <span>{formatDate(task.startDate)}</span>
            </div>
          )}
          {task.dueDate && (
            <div
              className={cn(
                'flex items-center gap-1',
                taskIsOverdue && 'text-rose-500 font-medium'
              )}
            >
              <Clock className="h-3.5 w-3.5" />
              <span>Due {formatDate(task.dueDate)}</span>
            </div>
          )}
        </div>

        {totalSubtasks > 0 && (
          <div className="space-y-2" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Subtasks</span>
              <span className="font-medium">
                {completedSubtasks}/{totalSubtasks}
              </span>
            </div>
            <div className="h-1.5 bg-muted rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-violet-500 to-purple-500 transition-all duration-300"
                style={{
                  width: `${(completedSubtasks / totalSubtasks) * 100}%`,
                }}
              />
            </div>
            <div className="space-y-1 mt-2">
              {task.subtasks?.slice(0, 3).map((subtask: Subtask) => (
                <div
                  key={subtask.id}
                  className="flex items-center gap-2 text-sm cursor-pointer hover:bg-muted/50 p-1 rounded"
                  onClick={() =>
                    subtask.id && toggleSubtaskMutation.mutate(subtask.id)
                  }
                >
                  {subtask.completed ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                  ) : (
                    <Circle className="h-4 w-4 text-muted-foreground" />
                  )}
                  <span
                    className={cn(
                      'flex-1 truncate',
                      subtask.completed && 'line-through text-muted-foreground'
                    )}
                  >
                    {subtask.title}
                  </span>
                  {subtask.assignee && (
                    <div className="h-5 w-5 rounded-full bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center text-[10px] text-white font-medium">
                      {getInitials(
                        subtask.assignee.firstName,
                        subtask.assignee.lastName
                      )}
                    </div>
                  )}
                </div>
              ))}
              {totalSubtasks > 3 && (
                <div className="text-xs text-muted-foreground pl-6">
                  +{totalSubtasks - 3} more
                </div>
              )}
            </div>
          </div>
        )}

        {task.employee && (
          <div className="flex items-center gap-2 mt-3 pt-3 border-t">
            <div className="h-6 w-6 rounded-full bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center text-xs text-white font-medium">
              {getInitials(task.employee.firstName, task.employee.lastName)}
            </div>
            <span className="text-sm text-muted-foreground">
              {task.employee.firstName} {task.employee.lastName}
            </span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
