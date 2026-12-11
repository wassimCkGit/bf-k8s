import { Controller, Get } from '@nestjs/common';
import { DataSource } from 'typeorm';

@Controller()
export class AppController {
  constructor(private readonly dataSource: DataSource) {}

  /** GET /api/health : vérifie que l'API répond et que la DB est joignable. */
  @Get('health')
  async health() {
    await this.dataSource.query('SELECT 1');
    return {
      status: 'ok',
      database: 'up',
      environment: process.env.NODE_ENV ?? 'development',
    };
  }
}
