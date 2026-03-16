import { useMemo } from 'react';
import type { Task } from '@/types';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { cn, formatDate, isOverdue, getInitials } from '@/lib/utils';
import {
  differenceInDays,
  startOfDay,
  addDays,
  format,
  eachDayOfInterval,
  isWeekend,
  isSameDay,
} from 'date-fns';

interface GanttChartProps {
  tasks: Task[];
  onTaskClick: (task: Task) => void;
}

export function GanttChart({ tasks, onTaskClick }: GanttChartProps) {
  const { dateRange, taskBars, dayWidth, totalDays } = useMemo(() => {
    const now = startOfDay(new Date());
    const tasksWithDates = tasks.filter((t) => t.startDate || t.dueDate);

    if (tasksWithDates.length === 0) {
      const start = addDays(now, -7);
      const end = addDays(now, 30);
      return {
        dateRange: { start, end },
        taskBars: [],
        dayWidth: 40,
        totalDays: 37,
      };
    }

    const dates = tasksWithDates.flatMap((t) => {
      const result = [];
      if (t.startDate) result.push(new Date(t.startDate));
      if (t.dueDate) result.push(new Date(t.dueDate));
      return result;
    });

    const minDate = new Date(Math.min(...dates.map((d) => d.getTime())));
    const maxDate = new Date(Math.max(...dates.map((d) => d.getTime())));

    const start = addDays(startOfDay(minDate), -3);
    const end = addDays(startOfDay(maxDate), 7);
    const days = differenceInDays(end, start) + 1;
    const width = 40;

    const bars = tasksWithDates.map((task) => {
      const taskStart = task.startDate
        ? startOfDay(new Date(task.startDate))
        : task.dueDate
        ? addDays(startOfDay(new Date(task.dueDate)), -3)
        : now;
      const taskEnd = task.dueDate
        ? startOfDay(new Date(task.dueDate))
        : task.startDate
        ? addDays(startOfDay(new Date(task.startDate)), 3)
        : now;

      const leftOffset = differenceInDays(taskStart, start);
      const duration = differenceInDays(taskEnd, taskStart) + 1;

      return {
        task,
        left: leftOffset * width,
        width: duration * width,
        isOverdue: isOverdue(task.dueDate) && task.status !== 'done',
      };
    });

    return {
      dateRange: { start, end },
      taskBars: bars,
      dayWidth: width,
      totalDays: days,
    };
  }, [tasks]);

  const days = useMemo(() => {
    return eachDayOfInterval({
      start: dateRange.start,
      end: dateRange.end,
    });
  }, [dateRange]);

  const getStatusColor = (status: string, isTaskOverdue: boolean) => {
    if (isTaskOverdue) return 'bg-gradient-to-r from-rose-500 to-rose-600';
    switch (status) {
      case 'todo':
        return 'bg-gradient-to-r from-slate-400 to-slate-500';
      case 'in-progress':
        return 'bg-gradient-to-r from-amber-400 to-amber-500';
      case 'done':
        return 'bg-gradient-to-r from-emerald-400 to-emerald-500';
      default:
        return 'bg-gradient-to-r from-slate-400 to-slate-500';
    }
  };

  const today = startOfDay(new Date());
  const todayOffset = differenceInDays(today, dateRange.start);

  if (tasks.length === 0) {
    return (
      <div className="flex items-center justify-center h-64 text-muted-foreground">
        <p>No tasks with dates to display</p>
      </div>
    );
  }

  return (
    <TooltipProvider>
      <div className="relative overflow-auto bg-card rounded-xl border">
        <div className="min-w-fit">
          {/* Header with dates */}
          <div className="sticky top-0 z-20 bg-card border-b">
            {/* Month labels */}
            <div className="flex border-b">
              <div className="w-64 flex-shrink-0 px-4 py-2 bg-muted/50 font-semibold text-sm">
                Task
              </div>
              <div className="flex">
                {days.map((day, i) => {
                  const showMonth =
                    i === 0 || day.getDate() === 1;
                  return (
                    <div
                      key={i}
                      className="flex-shrink-0 text-center text-xs font-medium text-muted-foreground"
                      style={{ width: dayWidth }}
                    >
                      {showMonth && (
                        <span className="text-foreground">
                          {format(day, 'MMM')}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Day labels */}
            <div className="flex">
              <div className="w-64 flex-shrink-0 px-4 py-1.5 bg-muted/50 text-xs text-muted-foreground">
                Ordered by due date
              </div>
              <div className="flex">
                {days.map((day, i) => {
                  const isToday = isSameDay(day, today);
                  const weekend = isWeekend(day);
                  return (
                    <div
                      key={i}
                      className={cn(
                        'flex-shrink-0 text-center py-1.5 text-xs',
                        weekend && 'bg-muted/30',
                        isToday && 'bg-primary/10 font-bold text-primary'
                      )}
                      style={{ width: dayWidth }}
                    >
                      <div>{format(day, 'd')}</div>
                      <div className="text-[10px] text-muted-foreground">
                        {format(day, 'EEE')}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Task rows */}
          <div className="relative">
            {/* Today line */}
            {todayOffset >= 0 && todayOffset < totalDays && (
              <div
                className="absolute top-0 bottom-0 w-0.5 bg-primary/60 z-10"
                style={{ left: 256 + todayOffset * dayWidth + dayWidth / 2 }}
              />
            )}

            {/* Grid background */}
            <div className="absolute inset-0 flex pointer-events-none">
              <div className="w-64 flex-shrink-0" />
              <div className="flex flex-1">
                {days.map((day, i) => (
                  <div
                    key={i}
                    className={cn(
                      'flex-shrink-0 border-r border-muted/50',
                      isWeekend(day) && 'bg-muted/20'
                    )}
                    style={{ width: dayWidth }}
                  />
                ))}
              </div>
            </div>

            {/* Task bars */}
            {taskBars.map(({ task, left, width, isOverdue: taskIsOverdue }) => (
              <div
                key={task.id}
                className="flex items-center border-b hover:bg-muted/30 transition-colors group"
                style={{ height: 52 }}
              >
                {/* Task info */}
                <div className="w-64 flex-shrink-0 px-4 flex items-center gap-3">
                  {task.employee && (
                    <div className="h-7 w-7 rounded-full bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center text-xs text-white font-medium flex-shrink-0">
                      {getInitials(
                        task.employee.firstName,
                        task.employee.lastName
                      )}
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-medium truncate">
                      {task.title}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {task.dueDate && formatDate(task.dueDate)}
                    </div>
                  </div>
                </div>

                {/* Gantt bar */}
                <div className="flex-1 relative h-full flex items-center">
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <div
                        className={cn(
                          'absolute h-8 rounded-md cursor-pointer gantt-bar shadow-sm',
                          getStatusColor(task.status, taskIsOverdue),
                          taskIsOverdue && 'animate-pulse'
                        )}
                        style={{
                          left: left,
                          width: Math.max(width, dayWidth),
                        }}
                        onClick={() => onTaskClick(task)}
                      >
                        <div className="h-full px-2 flex items-center">
                          <span className="text-xs text-white font-medium truncate">
                            {task.title}
                          </span>
                        </div>
                      </div>
                    </TooltipTrigger>
                    <TooltipContent side="top" className="max-w-xs">
                      <div className="space-y-1">
                        <p className="font-semibold">{task.title}</p>
                        <p className="text-xs">
                          Status:{' '}
                          {task.status === 'in-progress'
                            ? 'In Progress'
                            : task.status.charAt(0).toUpperCase() +
                              task.status.slice(1)}
                        </p>
                        <p className="text-xs">
                          Priority:{' '}
                          {task.priority.charAt(0).toUpperCase() +
                            task.priority.slice(1)}
                        </p>
                        {task.startDate && (
                          <p className="text-xs">
                            Start: {formatDate(task.startDate)}
                          </p>
                        )}
                        {task.dueDate && (
                          <p className="text-xs">
                            Due: {formatDate(task.dueDate)}
                          </p>
                        )}
                        {taskIsOverdue && (
                          <p className="text-xs text-rose-400 font-medium">
                            ⚠️ Overdue!
                          </p>
                        )}
                      </div>
                    </TooltipContent>
                  </Tooltip>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </TooltipProvider>
  );
}
