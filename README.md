# TaskFlow - Task Management System

A modern, full-stack task management application built with NestJS and React. Manage employees, tasks, and subtasks with an intuitive interface featuring Kanban boards and Gantt chart timelines.

![Node](https://img.shields.io/badge/node-%3E%3D18.0.0-brightgreen.svg)
![TypeScript](https://img.shields.io/badge/typescript-5.3-blue.svg)

## ✨ Features

### Core Functionality
- **Employee Management** - Full CRUD operations for employees
- **Task Management** - Create, edit, delete, and organize tasks
- **Subtask Support** - Break down tasks into manageable subtasks with assignees
- **Status Tracking** - Track tasks through Todo → In Progress → Done workflow
- **Priority Levels** - Assign low, medium, or high priority to tasks
- **Due Date Management** - Set start and due dates with overdue highlighting

### User Interface
- **Kanban Board View** - Visual task organization by status
- **Gantt Chart Timeline** - Timeline view with color-coded status bars
- **Employee Filtering** - Filter tasks by assigned employee
- **Modern UI** - Built with ShadcnUI and Tailwind CSS
- **Responsive Design** - Works seamlessly on desktop and mobile devices
- **Real-time Updates** - Instant UI updates with React Query

### Security & Authentication
- **JWT Authentication** - Secure token-based authentication
- **Protected Routes** - All API endpoints require authentication
- **User Registration & Login** - Complete auth flow
- **Password Hashing** - Bcrypt password encryption

### Developer Experience
- **RESTful API** - Well-structured REST endpoints
- **Swagger Documentation** - Interactive API documentation at `/api`
- **TypeScript** - Full type safety across the stack
- **Unit Tests** - Comprehensive test coverage
- **Docker Support** - One-command setup with docker-compose
- **Environment Configuration** - Flexible environment variable setup

## 🛠️ Tech Stack

### Backend
- **NestJS** - Progressive Node.js framework
- **TypeORM** - Object-Relational Mapping
- **SQLite** - Lightweight database (sql.js)
- **JWT** - JSON Web Token authentication
- **Passport** - Authentication middleware
- **Bcrypt** - Password hashing
- **Swagger** - API documentation
- **class-validator** - Request validation

### Frontend
- **React 18** - UI library
- **TypeScript** - Type-safe JavaScript
- **Vite** - Fast build tool
- **TanStack Query** - Data fetching and caching
- **ShadcnUI** - Modern UI components
- **Tailwind CSS** - Utility-first CSS framework
- **date-fns** - Date manipulation
- **Axios** - HTTP client

## 📋 Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v18.0.0 or higher)
- **npm** (v9.0.0 or higher) or **yarn**
- **Git** (for cloning the repository)
- **Docker** (optional, for containerized setup)

## 🚀 Quick Start

### Option 1: Docker Compose (Recommended)

The easiest way to get started:

```bash
# Clone the repository
git clone <https://github.com/tnywlf/page-street-test-assignment.git>
cd page-street-test-assignment

# Start all services
docker compose up

# The application will be available at:
# Frontend: http://localhost:5173
# Backend: http://localhost:3001
# Swagger: http://localhost:3001/api
```

### Option 2: Manual Setup

#### 1. Clone the Repository

```bash
git clone <https://github.com/tnywlf/page-street-test-assignment.git>
cd page-street-test-assignment
```

#### 2. Backend Setup

```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Set up environment variables
# Windows PowerShell
.\setup-env.ps1

# Linux/Mac
chmod +x setup-env.sh && ./setup-env.sh

# Or manually copy the example file
cp env.example .env

# Seed the database with sample data
npm run seed

# Start the development server
npm run start:dev
```

The backend will be running at `http://localhost:3001`

#### 3. Frontend Setup

```bash
# Navigate to frontend directory (in a new terminal)
cd frontend

# Install dependencies
npm install

# Set up environment variables
# Windows PowerShell
.\setup-env.ps1

# Linux/Mac
chmod +x setup-env.sh && ./setup-env.sh

# Or manually copy the example file
cp env.example .env

# Start the development server
npm run dev
```

The frontend will be running at `http://localhost:5173`

## ⚙️ Environment Configuration

### Backend Environment Variables

Create a `.env` file in the `backend` directory:

```env
# JWT Configuration
JWT_SECRET=task-management-secret-key-change-in-production
JWT_EXPIRES_IN=7d

# Server Configuration
PORT=3001
NODE_ENV=development

# Database Configuration
DB_TYPE=sqljs
DB_LOCATION=task-management.db

# CORS Configuration
CORS_ORIGIN=http://localhost:5173,http://localhost:5174
```

### Frontend Environment Variables

Create a `.env` file in the `frontend` directory:

```env
# API Configuration
VITE_API_URL=http://localhost:3001

# App Configuration
VITE_APP_NAME=TaskFlow
```

### Environment Setup Scripts

Use the provided scripts to quickly set up environment files:

**Windows:**
```powershell
.\setup-env.ps1
```

**Linux/Mac:**
```bash
chmod +x setup-env.sh && ./setup-env.sh
```

## 🔐 Authentication

### Demo Credentials

The seed script creates a demo user:

- **Email:** `demo@example.com`
- **Password:** `demo123`

### Registering a New User

1. Click "Sign up" on the login page
2. Fill in your details:
   - First Name
   - Last Name
   - Email
   - Password (minimum 6 characters)
3. Click "Create Account"

### API Authentication

All API endpoints (except `/auth/login` and `/auth/register`) require authentication. Include the JWT token in the Authorization header:

```
Authorization: Bearer <your-jwt-token>
```

## 📚 API Documentation

Once the backend is running, access the interactive Swagger documentation at:

```
http://localhost:3001/api
```

### Available Endpoints

#### Authentication
- `POST /auth/register` - Register a new user
- `POST /auth/login` - Login and get JWT token
- `GET /auth/profile` - Get current user profile (protected)

#### Employees
- `GET /employees` - Get all employees
- `POST /employees` - Create a new employee
- `GET /employees/:id` - Get employee by ID
- `PATCH /employees/:id` - Update employee
- `DELETE /employees/:id` - Delete employee

#### Tasks
- `GET /tasks?employeeId=` - Get all tasks (optionally filtered by employee)
- `POST /tasks` - Create a new task
- `GET /tasks/:id` - Get task by ID
- `PATCH /tasks/:id` - Update task
- `DELETE /tasks/:id` - Delete task
- `PATCH /tasks/:taskId/subtasks/:subtaskId/toggle` - Toggle subtask completion

## 🏗️ Project Structure

```
page-street-test-assignment/
├── backend/                 # NestJS backend application
│   ├── src/
│   │   ├── auth/           # Authentication module
│   │   │   ├── decorators/ # Custom decorators (Public, CurrentUser)
│   │   │   ├── dto/        # Data Transfer Objects
│   │   │   ├── entities/   # User entity
│   │   │   ├── guards/    # JWT auth guard
│   │   │   └── strategies/ # Passport strategies
│   │   ├── employees/      # Employee module
│   │   ├── tasks/          # Task module
│   │   ├── app.module.ts   # Root module
│   │   ├── main.ts         # Application entry point
│   │   └── seed.ts         # Database seeding script
│   ├── Dockerfile          # Backend Docker configuration
│   ├── env.example         # Environment variables template
│   └── package.json
│
├── frontend/               # React frontend application
│   ├── src/
│   │   ├── components/     # React components
│   │   │   ├── ui/         # ShadcnUI components
│   │   │   ├── AuthPage.tsx
│   │   │   ├── EmployeeSwitcher.tsx
│   │   │   ├── GanttChart.tsx
│   │   │   ├── TaskCard.tsx
│   │   │   └── TaskModal.tsx
│   │   ├── contexts/       # React contexts
│   │   ├── lib/            # Utilities and API client
│   │   ├── types/          # TypeScript type definitions
│   │   └── App.tsx         # Main application component
│   ├── Dockerfile          # Frontend Docker configuration
│   ├── env.example         # Environment variables template
│   └── package.json
│
├── docker-compose.yml      # Docker Compose configuration
├── .gitignore             # Git ignore rules
└── README.md              # This file
```

## 🧪 Testing

### Backend Tests

```bash
cd backend

# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:cov
```

### Test Coverage

The backend includes unit tests for:
- Employee service
- Task service
- Authentication service

## 📦 Building for Production

### Backend

```bash
cd backend

# Build the application
npm run build

# Start production server
npm run start:prod
```

### Frontend

```bash
cd frontend

# Build for production
npm run build

# The built files will be in the `dist` directory
# Serve with any static file server (nginx, Apache, etc.)
```

## 🐳 Docker Deployment

### Build and Run with Docker Compose

```bash
# Build and start all services
docker compose up --build

# Run in detached mode
docker compose up -d

# Stop services
docker compose down

# View logs
docker compose logs -f
```

### Individual Docker Builds

**Backend:**
```bash
cd backend
docker build -t task-management-backend .
docker run -p 3001:3001 task-management-backend
```

**Frontend:**
```bash
cd frontend
docker build -t task-management-frontend .
docker run -p 5173:5173 task-management-frontend
```

## 🔒 Security Considerations

### Production Checklist

- [ ] Change `JWT_SECRET` to a strong, randomly generated string
- [ ] Set `NODE_ENV=production`
- [ ] Configure `CORS_ORIGIN` to your production domain(s)
- [ ] Use a production database (PostgreSQL recommended)
- [ ] Enable HTTPS
- [ ] Set up rate limiting
- [ ] Configure proper logging
- [ ] Review and update dependencies regularly
- [ ] Use environment variables for all sensitive data
- [ ] Never commit `.env` files to version control

### Best Practices

- **JWT Secret**: Use a cryptographically secure random string (minimum 32 characters)
- **Password Policy**: Enforce strong password requirements
- **Token Expiration**: Adjust `JWT_EXPIRES_IN` based on your security needs
- **CORS**: Restrict CORS origins in production to your frontend domain only
- **Database**: Use connection pooling and proper indexing for production databases

## 🛣️ Roadmap

Potential future enhancements:

- [ ] Real-time collaboration with WebSockets
- [ ] Task comments and activity feed
- [ ] File attachments for tasks
- [ ] Email notifications
- [ ] Task templates
- [ ] Advanced filtering and search
- [ ] Export/import functionality
- [ ] Mobile app (React Native)
- [ ] Dark mode toggle
- [ ] Multi-language support

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Development Guidelines

- Follow TypeScript best practices
- Write unit tests for new features
- Update documentation as needed
- Follow the existing code style
- Ensure all tests pass before submitting

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 👥 Authors

- **Your Name** - Initial work

## 🙏 Acknowledgments

- [NestJS](https://nestjs.com/) - Progressive Node.js framework
- [React](https://react.dev/) - UI library
- [ShadcnUI](https://ui.shadcn.com/) - Beautiful UI components
- [Vite](https://vitejs.dev/) - Next generation frontend tooling

## 📞 Support

For support, email nathan.heaton.025@gmail.com or open an issue in the repository.

## 📄 Changelog

### Version 1.0.0
- Initial release
- Employee management
- Task management with subtasks
- JWT authentication
- Kanban board and Gantt chart views
- Docker support
- Unit tests
- Swagger API documentation

---

**Made with ❤️ using NestJS and React**
