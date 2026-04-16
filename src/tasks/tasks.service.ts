import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Task } from './entities/task.entity';
import { User, UserRole } from '../users/entities/user.entity';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { QueryTaskDto } from './dto/query-task.dto';

@Injectable()
export class TasksService {
  constructor(
    @InjectRepository(Task)
    private readonly taskRepository: Repository<Task>,
  ) {}

  /** Creates a task owned by the authenticated user. */
  async create(dto: CreateTaskDto, user: User): Promise<Task> {
    const task = this.taskRepository.create({ ...dto, user_id: user.id });
    return this.taskRepository.save(task);
  }

  /**
   * Returns a paginated list of tasks.
   * Admins see all tasks; regular users see only their own.
   */
  async findAll(
    query: QueryTaskDto,
    user: User,
  ): Promise<{ data: Task[]; total: number; page: number; limit: number }> {
    const { status, search, page = 1, limit = 10 } = query;

    const qb = this.taskRepository.createQueryBuilder('task');

    // Scope to the current user unless admin
    if (user.role !== UserRole.ADMIN) {
      qb.where('task.user_id = :userId', { userId: user.id });
    }

    if (status) qb.andWhere('task.status = :status', { status });

    if (search) {
      qb.andWhere(
        '(task.title ILIKE :search OR task.description ILIKE :search)',
        { search: `%${search}%` },
      );
    }

    qb.orderBy('task.createdAt', 'DESC')
      .skip((page - 1) * limit)
      .take(limit);

    const [data, total] = await qb.getManyAndCount();
    return { data, total, page, limit };
  }

  /** Returns a single task, enforcing ownership for non-admins. */
  async findOne(id: string, user: User): Promise<Task> {
    const task = await this.taskRepository.findOne({ where: { id } });
    if (!task) throw new NotFoundException(`Task ${id} not found`);
    this.checkOwnership(task, user);
    return task;
  }

  /** Updates a task, enforcing ownership for non-admins. */
  async update(id: string, dto: UpdateTaskDto, user: User): Promise<Task> {
    const task = await this.findOne(id, user);
    Object.assign(task, dto);
    return this.taskRepository.save(task);
  }

  /** Deletes a task, enforcing ownership for non-admins. */
  async remove(id: string, user: User): Promise<void> {
    const task = await this.findOne(id, user);
    await this.taskRepository.remove(task);
  }

  /** Throws ForbiddenException if the user does not own the task and is not admin. */
  private checkOwnership(task: Task, user: User): void {
    if (user.role !== UserRole.ADMIN && task.user_id !== user.id) {
      throw new ForbiddenException('You do not have access to this task');
    }
  }
}
