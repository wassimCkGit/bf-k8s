import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

export interface Task {
  id: number;
  title: string;
  done: boolean;
  createdAt: string;
}

export interface Health {
  status: string;
  database: string;
  environment: string;
}

/**
 * Le front appelle toujours l'API en chemin relatif (/api/...).
 * C'est l'infrastructure (proxy de dev ou reverse proxy de prod) qui
 * achemine ces requêtes vers le backend.
 */
@Injectable({ providedIn: 'root' })
export class TaskService {
  private readonly http = inject(HttpClient);

  health(): Observable<Health> {
    return this.http.get<Health>('/api/health');
  }

  list(): Observable<Task[]> {
    return this.http.get<Task[]>('/api/tasks');
  }

  create(title: string): Observable<Task> {
    return this.http.post<Task>('/api/tasks', { title });
  }

  setDone(id: number, done: boolean): Observable<Task> {
    return this.http.patch<Task>(`/api/tasks/${id}`, { done });
  }

  remove(id: number): Observable<void> {
    return this.http.delete<void>(`/api/tasks/${id}`);
  }
}
