import { BadRequestException, NotFoundException } from '@nestjs/common';
import { Repository } from 'typeorm';
import { Task } from './task.entity.js';
import { TasksService } from './tasks.service.js';

describe('TasksService', () => {
  const repo = {
    create: vi.fn((data: Partial<Task>) => data),
    save: vi.fn((task: Partial<Task>) => Promise.resolve({ id: 1, ...task })),
    findOneBy: vi.fn(),
    delete: vi.fn(),
  };
  const service = new TasksService(repo as unknown as Repository<Task>);

  it('crée une tâche en nettoyant le titre', async () => {
    await expect(service.create('  Apprendre Docker ')).resolves.toMatchObject({
      title: 'Apprendre Docker',
    });
  });

  it('refuse un titre vide', () => {
    expect(() => service.create('   ')).toThrow(BadRequestException);
  });

  it('renvoie 404 si la tâche à modifier est introuvable', async () => {
    repo.findOneBy.mockResolvedValue(null);
    await expect(service.setDone(42, true)).rejects.toThrow(NotFoundException);
  });

  it('renvoie 404 si la tâche à supprimer est introuvable', async () => {
    repo.delete.mockResolvedValue({ affected: 0 });
    await expect(service.remove(42)).rejects.toThrow(NotFoundException);
  });
});
