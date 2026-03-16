import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TasksService } from './tasks.service';
import { Task, TaskStatus, TaskPriority } from './entities/task.entity';
import { Subtask } from './entities/subtask.entity';
import { NotFoundException } from '@nestjs/common';

describe('TasksService', () => {
  let service: TasksService;
  let taskRepository: Repository<Task>;
  let subtaskRepository: Repository<Subtask>;

  const mockTask: Task = {
    id: 1,
    title: 'Test Task',
    description: 'Test Description',
    status: TaskStatus.TODO,
    priority: TaskPriority.MEDIUM,
    startDate: '2024-01-01',
    dueDate: '2024-01-31',
    createdAt: new Date(),
    employeeId: 1,
    employee: null as any,
    subtasks: [],
  };

  const mockSubtask: Subtask = {
    id: 1,
    title: 'Test Subtask',
    completed: false,
    startDate: null as any,
    endDate: null as any,
    taskId: 1,
    task: null as any,
    assigneeId: null as any,
    assignee: null as any,
  };

  const mockTaskRepository = {
    create: jest.fn().mockImplementation((dto) => dto),
    save: jest.fn().mockResolvedValue(mockTask),
    findOne: jest.fn().mockResolvedValue(mockTask),
    remove: jest.fn().mockResolvedValue(mockTask),
    createQueryBuilder: jest.fn(() => ({
      leftJoinAndSelect: jest.fn().mockReturnThis(),
      where: jest.fn().mockReturnThis(),
      orderBy: jest.fn().mockReturnThis(),
      getMany: jest.fn().mockResolvedValue([mockTask]),
    })),
  };

  const mockSubtaskRepository = {
    create: jest.fn().mockImplementation((dto) => dto),
    save: jest.fn().mockResolvedValue(mockSubtask),
    findOne: jest.fn().mockResolvedValue(mockSubtask),
    update: jest.fn().mockResolvedValue({ affected: 1 }),
    delete: jest.fn().mockResolvedValue({ affected: 1 }),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TasksService,
        {
          provide: getRepositoryToken(Task),
          useValue: mockTaskRepository,
        },
        {
          provide: getRepositoryToken(Subtask),
          useValue: mockSubtaskRepository,
        },
      ],
    }).compile();

    service = module.get<TasksService>(TasksService);
    taskRepository = module.get<Repository<Task>>(getRepositoryToken(Task));
    subtaskRepository = module.get<Repository<Subtask>>(
      getRepositoryToken(Subtask),
    );
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create a task', async () => {
      const createDto = {
        title: 'Test Task',
        description: 'Test Description',
        employeeId: 1,
      };

      mockTaskRepository.findOne.mockResolvedValueOnce(mockTask);

      const result = await service.create(createDto);

      expect(mockTaskRepository.create).toHaveBeenCalled();
      expect(mockTaskRepository.save).toHaveBeenCalled();
      expect(result).toEqual(mockTask);
    });

    it('should create a task with subtasks', async () => {
      const createDto = {
        title: 'Test Task',
        employeeId: 1,
        subtasks: [{ title: 'Subtask 1', completed: false }],
      };

      mockTaskRepository.findOne.mockResolvedValueOnce(mockTask);

      const result = await service.create(createDto);

      expect(mockSubtaskRepository.create).toHaveBeenCalled();
      expect(mockSubtaskRepository.save).toHaveBeenCalled();
    });
  });

  describe('findAll', () => {
    it('should return an array of tasks', async () => {
      const result = await service.findAll();

      expect(mockTaskRepository.createQueryBuilder).toHaveBeenCalled();
      expect(result).toEqual([mockTask]);
    });

    it('should filter by employeeId', async () => {
      const result = await service.findAll(1);

      expect(mockTaskRepository.createQueryBuilder).toHaveBeenCalled();
    });
  });

  describe('findOne', () => {
    it('should return a task by id', async () => {
      const result = await service.findOne(1);

      expect(mockTaskRepository.findOne).toHaveBeenCalledWith({
        where: { id: 1 },
        relations: ['subtasks', 'subtasks.assignee', 'employee'],
      });
      expect(result).toEqual(mockTask);
    });

    it('should throw NotFoundException if task not found', async () => {
      mockTaskRepository.findOne.mockResolvedValueOnce(null);

      await expect(service.findOne(999)).rejects.toThrow(NotFoundException);
    });
  });

  describe('remove', () => {
    it('should remove a task', async () => {
      await service.remove(1);

      expect(mockTaskRepository.findOne).toHaveBeenCalled();
      expect(mockTaskRepository.remove).toHaveBeenCalledWith(mockTask);
    });
  });

  describe('toggleSubtaskCompletion', () => {
    it('should toggle subtask completion', async () => {
      const result = await service.toggleSubtaskCompletion(1, 1);

      expect(mockSubtaskRepository.findOne).toHaveBeenCalledWith({
        where: { id: 1, taskId: 1 },
      });
      expect(mockSubtaskRepository.save).toHaveBeenCalled();
    });

    it('should throw NotFoundException if subtask not found', async () => {
      mockSubtaskRepository.findOne.mockResolvedValueOnce(null);

      await expect(service.toggleSubtaskCompletion(1, 999)).rejects.toThrow(
        NotFoundException,
      );
    });
  });
});
