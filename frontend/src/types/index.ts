export interface Employee {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  role: string;
  department: string;
  createdAt: string;
}

export interface Subtask {
  id?: number;
  title: string;
  completed: boolean;
  startDate?: string;
  endDate?: string;
  assigneeId?: number;
  assignee?: {
    id: number;
    firstName: string;
    lastName: string;
  };
}

export type TaskStatus = 'todo' | 'in-progress' | 'done';
export type TaskPriority = 'low' | 'medium' | 'high';

export interface Task {
  id: number;
  title: string;
  description?: string;
  status: TaskStatus;
  priority: TaskPriority;
  startDate?: string;
  dueDate?: string;
  createdAt: string;
  employeeId: number;
  employee?: Employee;
  subtasks: Subtask[];
}

export interface CreateTaskDto {
  title: string;
  description?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  startDate?: string;
  dueDate?: string;
  employeeId: number;
  subtasks?: Omit<Subtask, 'id'>[];
}

export interface UpdateTaskDto {
  title?: string;
  description?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  startDate?: string;
  dueDate?: string;
  employeeId?: number;
  subtasks?: Subtask[];
}

export interface CreateEmployeeDto {
  firstName: string;
  lastName: string;
  email: string;
  role: string;
  department: string;
}
