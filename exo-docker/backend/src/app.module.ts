import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller.js';
import { Task } from './tasks/task.entity.js';
import { TasksModule } from './tasks/tasks.module.js';

@Module({
  imports: [
    // Toute la configuration passe par des variables d'environnement.
    // Les valeurs par défaut correspondent à un PostgreSQL local.
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.DB_HOST ?? 'localhost',
      port: Number(process.env.DB_PORT ?? 5432),
      username: process.env.DB_USER ?? 'postgres',
      password: process.env.DB_PASSWORD ?? 'postgres',
      database: process.env.DB_NAME ?? 'app',
      entities: [Task],
      // Crée/ajuste les tables au démarrage. Pratique pour un projet de
      // cours, à remplacer par des migrations dans un vrai projet.
      synchronize: true,
    }),
    TasksModule,
  ],
  controllers: [AppController],
})
export class AppModule {}
