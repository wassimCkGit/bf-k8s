import { Component, inject, signal } from '@angular/core';
import { Health, Task, TaskService } from './task.service';

@Component({
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  private readonly api = inject(TaskService);

  protected readonly tasks = signal<Task[]>([]);
  protected readonly health = signal<Health | null>(null);
  protected readonly error = signal<string | null>(null);
  protected readonly loading = signal(true);

  constructor() {
    this.refresh();
  }

  protected refresh(): void {
    this.loading.set(true);
    this.api.health().subscribe({
      next: (health) => this.health.set(health),
      error: () => this.health.set(null),
    });
    this.api.list().subscribe({
      next: (tasks) => {
        this.tasks.set(tasks);
        this.error.set(null);
        this.loading.set(false);
      },
      error: () => this.fail("Impossible de joindre l'API (/api). Le backend et la base tournent-ils ?"),
    });
  }

  protected add(input: HTMLInputElement): void {
    const title = input.value.trim();
    if (!title) return;
    this.api.create(title).subscribe({
      next: (task) => {
        this.tasks.update((tasks) => [...tasks, task]);
        this.error.set(null);
        input.value = '';
      },
      error: () => this.fail("La tâche n'a pas pu être créée."),
    });
  }

  protected toggle(task: Task): void {
    this.api.setDone(task.id, !task.done).subscribe({
      next: (updated) => {
        this.tasks.update((tasks) => tasks.map((t) => (t.id === updated.id ? updated : t)));
        this.error.set(null);
      },
      error: () => this.fail("La tâche n'a pas pu être modifiée."),
    });
  }

  protected remove(task: Task): void {
    this.api.remove(task.id).subscribe({
      next: () => {
        this.tasks.update((tasks) => tasks.filter((t) => t.id !== task.id));
        this.error.set(null);
      },
      error: () => this.fail("La tâche n'a pas pu être supprimée."),
    });
  }

  private fail(message: string): void {
    this.error.set(message);
    this.loading.set(false);
  }
}
