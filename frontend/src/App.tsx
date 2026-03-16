import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { taskApi } from '@/lib/api';
import type { Task } from '@/types';
import { AuthProvider, useAuth } from '@/contexts/AuthContext';
import { AuthPage } from '@/components/AuthPage';
import { EmployeeSwitcher } from '@/components/EmployeeSwitcher';
import { TaskCard } from '@/components/TaskCard';
import { TaskModal } from '@/components/TaskModal';
import { GanttChart } from '@/components/GanttChart';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Plus,
  LayoutGrid,
  GanttChartSquare,
  Sparkles,
  ListTodo,
  LogOut,
  User,
} from 'lucide-react';
import { getInitials } from '@/lib/utils';

type ViewMode = 'board' | 'timeline';

function Dashboard() {
  const { user, logout } = useAuth();
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<number | null>(
    null
  );
  const [viewMode, setViewMode] = useState<ViewMode>('board');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  const { data: tasks = [], isLoading } = useQuery({
    queryKey: ['tasks', selectedEmployeeId],
    queryFn: () => taskApi.getAll(selectedEmployeeId ?? undefined),
  });

  const handleEditTask = (task: Task) => {
    setEditingTask(task);
    setModalOpen(true);
  };

  const handleNewTask = () => {
    setEditingTask(null);
    setModalOpen(true);
  };

  const sortedTasks = [...tasks].sort((a, b) => {
    if (!a.dueDate && !b.dueDate) return 0;
    if (!a.dueDate) return 1;
    if (!b.dueDate) return -1;
    return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
  });

  const todoTasks = sortedTasks.filter((t) => t.status === 'todo');
  const inProgressTasks = sortedTasks.filter((t) => t.status === 'in-progress');
  const doneTasks = sortedTasks.filter((t) => t.status === 'done');

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-violet-50 dark:from-slate-950 dark:via-slate-900 dark:to-violet-950">
      {/* Decorative background elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-violet-400/20 rounded-full blur-3xl" />
        <div className="absolute top-1/2 -left-40 w-80 h-80 bg-purple-400/20 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 right-1/3 w-80 h-80 bg-indigo-400/20 rounded-full blur-3xl" />
      </div>

      <div className="relative">
        {/* Header */}
        <header className="sticky top-0 z-40 backdrop-blur-xl bg-white/80 dark:bg-slate-900/80 border-b border-slate-200/50 dark:border-slate-700/50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-16">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center shadow-lg shadow-violet-500/30">
                  <ListTodo className="h-5 w-5 text-white" />
                </div>
                <div>
                  <h1 className="text-xl font-bold bg-gradient-to-r from-violet-600 to-purple-600 bg-clip-text text-transparent">
                    TaskFlow
                  </h1>
                  <p className="text-xs text-muted-foreground">
                    Task Management System
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <EmployeeSwitcher
                  selectedEmployeeId={selectedEmployeeId}
                  onEmployeeChange={setSelectedEmployeeId}
                />

                <div className="flex items-center bg-muted rounded-lg p-1">
                  <Button
                    variant={viewMode === 'board' ? 'secondary' : 'ghost'}
                    size="sm"
                    onClick={() => setViewMode('board')}
                    className="gap-2"
                  >
                    <LayoutGrid className="h-4 w-4" />
                    Board
                  </Button>
                  <Button
                    variant={viewMode === 'timeline' ? 'secondary' : 'ghost'}
                    size="sm"
                    onClick={() => setViewMode('timeline')}
                    className="gap-2"
                  >
                    <GanttChartSquare className="h-4 w-4" />
                    Timeline
                  </Button>
                </div>

                <Button onClick={handleNewTask} className="gap-2">
                  <Plus className="h-4 w-4" />
                  New Task
                </Button>

                {/* User Menu */}
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button className="h-9 w-9 rounded-full bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center text-sm text-white font-medium shadow-md hover:shadow-lg transition-shadow">
                      {user ? getInitials(user.firstName, user.lastName) : <User className="h-4 w-4" />}
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-56">
                    <div className="px-2 py-1.5">
                      <p className="text-sm font-medium">
                        {user?.firstName} {user?.lastName}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {user?.email}
                      </p>
                    </div>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={logout} className="text-destructive">
                      <LogOut className="mr-2 h-4 w-4" />
                      Sign out
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
          </div>
        </header>

        {/* Main content */}
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {isLoading ? (
            <div className="flex items-center justify-center h-64">
              <div className="flex items-center gap-3 text-muted-foreground">
                <Sparkles className="h-5 w-5 animate-pulse" />
                <span>Loading tasks...</span>
              </div>
            </div>
          ) : viewMode === 'board' ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* To Do Column */}
              <div className="space-y-4">
                <div className="flex items-center gap-2 px-2">
                  <div className="h-3 w-3 rounded-full bg-slate-500" />
                  <h2 className="font-semibold text-sm uppercase tracking-wide text-muted-foreground">
                    To Do
                  </h2>
                  <span className="ml-auto text-xs bg-muted px-2 py-0.5 rounded-full">
                    {todoTasks.length}
                  </span>
                </div>
                <div className="space-y-3 stagger-children">
                  {todoTasks.map((task) => (
                    <TaskCard
                      key={task.id}
                      task={task}
                      onEdit={handleEditTask}
                    />
                  ))}
                  {todoTasks.length === 0 && (
                    <div className="text-center py-8 text-muted-foreground text-sm border-2 border-dashed rounded-xl">
                      No tasks to do
                    </div>
                  )}
                </div>
              </div>

              {/* In Progress Column */}
              <div className="space-y-4">
                <div className="flex items-center gap-2 px-2">
                  <div className="h-3 w-3 rounded-full bg-amber-500" />
                  <h2 className="font-semibold text-sm uppercase tracking-wide text-muted-foreground">
                    In Progress
                  </h2>
                  <span className="ml-auto text-xs bg-muted px-2 py-0.5 rounded-full">
                    {inProgressTasks.length}
                  </span>
                </div>
                <div className="space-y-3 stagger-children">
                  {inProgressTasks.map((task) => (
                    <TaskCard
                      key={task.id}
                      task={task}
                      onEdit={handleEditTask}
                    />
                  ))}
                  {inProgressTasks.length === 0 && (
                    <div className="text-center py-8 text-muted-foreground text-sm border-2 border-dashed rounded-xl">
                      No tasks in progress
                    </div>
                  )}
                </div>
              </div>

              {/* Done Column */}
              <div className="space-y-4">
                <div className="flex items-center gap-2 px-2">
                  <div className="h-3 w-3 rounded-full bg-emerald-500" />
                  <h2 className="font-semibold text-sm uppercase tracking-wide text-muted-foreground">
                    Done
                  </h2>
                  <span className="ml-auto text-xs bg-muted px-2 py-0.5 rounded-full">
                    {doneTasks.length}
                  </span>
                </div>
                <div className="space-y-3 stagger-children">
                  {doneTasks.map((task) => (
                    <TaskCard
                      key={task.id}
                      task={task}
                      onEdit={handleEditTask}
                    />
                  ))}
                  {doneTasks.length === 0 && (
                    <div className="text-center py-8 text-muted-foreground text-sm border-2 border-dashed rounded-xl">
                      No completed tasks
                    </div>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="animate-fade-in">
              <GanttChart tasks={sortedTasks} onTaskClick={handleEditTask} />
            </div>
          )}
        </main>
      </div>

      <TaskModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        task={editingTask}
        defaultEmployeeId={selectedEmployeeId}
      />
    </div>
  );
}

function AppContent() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-white to-violet-50">
        <div className="flex items-center gap-3 text-muted-foreground">
          <Sparkles className="h-5 w-5 animate-pulse" />
          <span>Loading...</span>
        </div>
      </div>
    );
  }

  return isAuthenticated ? <Dashboard /> : <AuthPage />;
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
