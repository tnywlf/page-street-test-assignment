import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Task } from './entities/task.entity';
import { Subtask } from './entities/subtask.entity';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';

@Injectable()
export class TasksService {
  constructor(
    @InjectRepository(Task)
    private readonly taskRepository: Repository<Task>,
    @InjectRepository(Subtask)
    private readonly subtaskRepository: Repository<Subtask>,
  ) {}

  async create(createTaskDto: CreateTaskDto): Promise<Task> {
    const { subtasks, ...taskData } = createTaskDto;

    const task = this.taskRepository.create(taskData);
    const savedTask = await this.taskRepository.save(task);

    if (subtasks && subtasks.length > 0) {
      const subtaskEntities = subtasks.map((subtask) =>
        this.subtaskRepository.create({
          ...subtask,
          taskId: savedTask.id,
        }),
      );
      await this.subtaskRepository.save(subtaskEntities);
    }

    return this.findOne(savedTask.id);
  }

  async findAll(employeeId?: number): Promise<Task[]> {
    const queryBuilder = this.taskRepository
      .createQueryBuilder('task')
      .leftJoinAndSelect('task.subtasks', 'subtask')
      .leftJoinAndSelect('subtask.assignee', 'assignee')
      .leftJoinAndSelect('task.employee', 'employee')
      .orderBy('task.dueDate', 'ASC');

    if (employeeId) {
      queryBuilder.where('task.employeeId = :employeeId', { employeeId });
    }

    return queryBuilder.getMany();
  }

  async findOne(id: number): Promise<Task> {
    const task = await this.taskRepository.findOne({
      where: { id },
      relations: ['subtasks', 'subtasks.assignee', 'employee'],
    });

    if (!task) {
      throw new NotFoundException(`Task with ID ${id} not found`);
    }

    return task;
  }

  async update(id: number, updateTaskDto: UpdateTaskDto): Promise<Task> {
    const task = await this.findOne(id);
    const { subtasks, ...taskData } = updateTaskDto;

    // Update task fields
    Object.assign(task, taskData);
    await this.taskRepository.save(task);

    // Handle subtasks update
    if (subtasks !== undefined) {
      // Get existing subtask IDs
      const existingSubtaskIds = task.subtasks.map((s) => s.id);
      const updatedSubtaskIds = subtasks
        .filter((s) => s.id !== undefined)
        .map((s) => s.id);

      // Delete subtasks that are not in the update
      const subtasksToDelete = existingSubtaskIds.filter(
        (id) => !updatedSubtaskIds.includes(id),
      );
      if (subtasksToDelete.length > 0) {
        await this.subtaskRepository.delete(subtasksToDelete);
      }

      // Update or create subtasks
      for (const subtaskData of subtasks) {
        if (subtaskData.id) {
          // Update existing subtask
          await this.subtaskRepository.update(subtaskData.id, subtaskData);
        } else {
          // Create new subtask
          const newSubtask = this.subtaskRepository.create({
            ...subtaskData,
            taskId: id,
          });
          await this.subtaskRepository.save(newSubtask);
        }
      }
    }

    return this.findOne(id);
  }

  async remove(id: number): Promise<void> {
    const task = await this.findOne(id);
    await this.taskRepository.remove(task);
  }

  async toggleSubtaskCompletion(
    taskId: number,
    subtaskId: number,
  ): Promise<Subtask> {
    const subtask = await this.subtaskRepository.findOne({
      where: { id: subtaskId, taskId },
    });

    if (!subtask) {
      throw new NotFoundException(
        `Subtask with ID ${subtaskId} not found in task ${taskId}`,
      );
    }

    subtask.completed = !subtask.completed;
    return this.subtaskRepository.save(subtask);
  }
}
