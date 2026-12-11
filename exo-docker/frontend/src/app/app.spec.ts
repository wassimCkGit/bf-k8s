import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { App } from './app';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();
  });

  it('affiche les tâches renvoyées par /api/tasks', async () => {
    const fixture = TestBed.createComponent(App);
    const http = TestBed.inject(HttpTestingController);

    http.expectOne('/api/health').flush({ status: 'ok', database: 'up', environment: 'test' });
    http
      .expectOne('/api/tasks')
      .flush([{ id: 1, title: 'Écrire un Dockerfile', done: false, createdAt: '2026-01-01T00:00:00Z' }]);
    await fixture.whenStable();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('h1')?.textContent).toContain('Exo Docker');
    expect(compiled.querySelector('li')?.textContent).toContain('Écrire un Dockerfile');
    http.verify();
  });
});
