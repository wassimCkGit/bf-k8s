import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Task } from './task.entity.js';

@Injectable()
export class TasksService {
  constructor(
    @InjectRepository(Task) private readonly tasks: Repository<Task>,
  ) {}

  findAll(): Promise<Task[]> {
    return this.tasks.find({ order: { createdAt: 'ASC', id: 'ASC' } });
  }

  create(title: unknown): Promise<Task> {
    if (typeof title !== 'string' || !title.trim() || title.length > 200) {
      throw new BadRequestException(
        'title est requis (texte de 1 à 200 caractères)',
      );
    }
    return this.tasks.save(this.tasks.create({ title: title.trim() }));
  }

  async setDone(id: number, done: unknown): Promise<Task> {
    if (typeof done !== 'boolean') {
      throw new BadRequestException('done doit être un booléen');
    }
    const task = await this.tasks.findOneBy({ id });
    if (!task) throw new NotFoundException(`Tâche ${id} introuvable`);
    task.done = done;
    return this.tasks.save(task);
  }

  async remove(id: number): Promise<void> {
    const result = await this.tasks.delete(id);
    if (!result.affected) throw new NotFoundException(`Tâche ${id} introuvable`);
  }
}
