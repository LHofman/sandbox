import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { TasksModule } from './Basics/Module/tasks.module';
import {
  /*logger,*/ LoggerMiddleware,
} from './Basics/Middleware/logger.middleware';
// import { TypeOrmModule } from '@nestjs/typeorm';
// import { addTransactionalDataSource } from 'typeorm-transactional';
// import { DataSource } from 'typeorm';
// import { TasksController } from './Controller/tasks.controller';

@Module({
  imports: [
    TasksModule,
    // TypeOrmModule.forRootAsync({
    //   useFactory() {
    //     return {
    //       type: 'mysql',
    //       host: 'localhost',
    //       port: 3306,
    //       username: 'root',
    //       password: 'root',
    //       database: 'test',
    //       entities: [],
    //       synchronize: true,
    //     };
    //   },
    //   // eslint-disable-next-line @typescript-eslint/require-await
    //   async dataSourceFactory(options) {
    //     if (!options) {
    //       throw new Error('TypeORM configuration options are not provided.');
    //     }

    //     return addTransactionalDataSource(new DataSource(options));
    //   },
    // }),
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(LoggerMiddleware).forRoutes('tasks');
    // consumer.apply(logger).forRoutes(TasksController);
  }
}
