import { DataSource } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import { Employee } from './employees/entities/employee.entity';
import { Task, TaskStatus, TaskPriority } from './tasks/entities/task.entity';
import { Subtask } from './tasks/entities/subtask.entity';
import { User } from './auth/entities/user.entity';

const dataSource = new DataSource({
  type: 'sqljs',
  location: 'task-management.db',
  autoSave: true,
  entities: [Employee, Task, Subtask, User],
  synchronize: true,
});

async function seed() {
  await dataSource.initialize();
  console.log('🌱 Seeding database...');

  const employeeRepo = dataSource.getRepository(Employee);
  const taskRepo = dataSource.getRepository(Task);
  const subtaskRepo = dataSource.getRepository(Subtask);
  const userRepo = dataSource.getRepository(User);

  // Clear existing data
  await subtaskRepo.createQueryBuilder().delete().execute();
  await taskRepo.createQueryBuilder().delete().execute();
  await employeeRepo.createQueryBuilder().delete().execute();
  await userRepo.createQueryBuilder().delete().execute();

  // Create demo user
  const hashedPassword = await bcrypt.hash('demo123', 10);
  const demoUser = await userRepo.save({
    email: 'demo@example.com',
    password: hashedPassword,
    firstName: 'Demo',
    lastName: 'User',
  });
  console.log(`✅ Created demo user: ${demoUser.email} / demo123`);

  // Create employees
  const employees = await employeeRepo.save([
    {
      firstName: 'Alice',
      lastName: 'Johnson',
      email: 'alice.johnson@example.com',
      role: 'Senior Developer',
      department: 'Engineering',
    },
    {
      firstName: 'Bob',
      lastName: 'Smith',
      email: 'bob.smith@example.com',
      role: 'Product Manager',
      department: 'Product',
    },
    {
      firstName: 'Carol',
      lastName: 'Williams',
      email: 'carol.williams@example.com',
      role: 'UX Designer',
      department: 'Design',
    },
    {
      firstName: 'David',
      lastName: 'Brown',
      email: 'david.brown@example.com',
      role: 'QA Engineer',
      department: 'Engineering',
    },
  ]);

  console.log(`✅ Created ${employees.length} employees`);

  const today = new Date();
  const formatDate = (date: Date) => date.toISOString().split('T')[0];
  const addDays = (date: Date, days: number) => {
    const result = new Date(date);
    result.setDate(result.getDate() + days);
    return result;
  };

  // Create tasks with subtasks
  const tasks = await taskRepo.save([
    {
      title: 'Implement User Authentication',
      description: 'Build JWT-based authentication system with login, logout, and password reset features',
      status: TaskStatus.IN_PROGRESS,
      priority: TaskPriority.HIGH,
      startDate: formatDate(addDays(today, -5)),
      dueDate: formatDate(addDays(today, 2)),
      employeeId: employees[0].id,
    },
    {
      title: 'Design Dashboard UI',
      description: 'Create mockups and prototypes for the main dashboard interface',
      status: TaskStatus.DONE,
      priority: TaskPriority.MEDIUM,
      startDate: formatDate(addDays(today, -10)),
      dueDate: formatDate(addDays(today, -2)),
      employeeId: employees[2].id,
    },
    {
      title: 'Write API Documentation',
      description: 'Document all REST API endpoints with examples and error codes',
      status: TaskStatus.TODO,
      priority: TaskPriority.LOW,
      startDate: formatDate(addDays(today, 1)),
      dueDate: formatDate(addDays(today, 7)),
      employeeId: employees[1].id,
    },
    {
      title: 'Database Optimization',
      description: 'Analyze and optimize database queries for better performance',
      status: TaskStatus.TODO,
      priority: TaskPriority.HIGH,
      startDate: formatDate(addDays(today, -1)),
      dueDate: formatDate(addDays(today, -1)), // Overdue!
      employeeId: employees[0].id,
    },
    {
      title: 'Integration Testing',
      description: 'Write and run integration tests for all API endpoints',
      status: TaskStatus.IN_PROGRESS,
      priority: TaskPriority.MEDIUM,
      startDate: formatDate(addDays(today, -3)),
      dueDate: formatDate(addDays(today, 5)),
      employeeId: employees[3].id,
    },
    {
      title: 'Mobile App Wireframes',
      description: 'Design wireframes for the mobile application',
      status: TaskStatus.TODO,
      priority: TaskPriority.MEDIUM,
      startDate: formatDate(addDays(today, 3)),
      dueDate: formatDate(addDays(today, 10)),
      employeeId: employees[2].id,
    },
  ]);

  console.log(`✅ Created ${tasks.length} tasks`);

  // Create subtasks
  const subtasks = await subtaskRepo.save([
    // Auth task subtasks
    { title: 'Set up JWT library', completed: true, taskId: tasks[0].id, assigneeId: employees[0].id },
    { title: 'Create login endpoint', completed: true, taskId: tasks[0].id, assigneeId: employees[0].id },
    { title: 'Create logout endpoint', completed: false, taskId: tasks[0].id, assigneeId: employees[0].id },
    { title: 'Implement password reset', completed: false, taskId: tasks[0].id, assigneeId: employees[0].id },
    { title: 'Add email verification', completed: false, taskId: tasks[0].id, assigneeId: employees[0].id },

    // Dashboard UI subtasks
    { title: 'Create wireframes', completed: true, taskId: tasks[1].id, assigneeId: employees[2].id },
    { title: 'Design color palette', completed: true, taskId: tasks[1].id, assigneeId: employees[2].id },
    { title: 'Build prototypes', completed: true, taskId: tasks[1].id, assigneeId: employees[2].id },

    // API Documentation subtasks
    { title: 'Document auth endpoints', completed: false, taskId: tasks[2].id, assigneeId: employees[1].id },
    { title: 'Document user endpoints', completed: false, taskId: tasks[2].id, assigneeId: employees[1].id },
    { title: 'Add code examples', completed: false, taskId: tasks[2].id, assigneeId: employees[1].id },

    // Integration testing subtasks
    { title: 'Set up test environment', completed: true, taskId: tasks[4].id, assigneeId: employees[3].id },
    { title: 'Write auth tests', completed: true, taskId: tasks[4].id, assigneeId: employees[3].id },
    { title: 'Write user tests', completed: false, taskId: tasks[4].id, assigneeId: employees[3].id },
    { title: 'Write task tests', completed: false, taskId: tasks[4].id, assigneeId: employees[3].id },
  ]);

  console.log(`✅ Created ${subtasks.length} subtasks`);

  await dataSource.destroy();
  console.log('🎉 Database seeded successfully!');
}

seed().catch(console.error);
