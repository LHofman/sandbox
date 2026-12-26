import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { HttpExceptionFilter } from './Basics/Exception/http-exception.filter';
// import {
//   initializeTransactionalContext,
//   StorageDriver,
// } from 'typeorm-transactional';
// import { LoggerMiddleware } from './Middleware/logger.middleware';

async function bootstrap() {
  // initializeTransactionalContext({ storageDriver: StorageDriver.AUTO });

  const app = await NestFactory.create(AppModule);
  // app.use(LoggerMiddleware);
  app.useGlobalFilters(new HttpExceptionFilter());
  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
