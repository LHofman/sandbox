import type TaskAggregate from '../TaskAggregate';

export default interface TaskAggregateRepository {
  findById(id: string): Promise<TaskAggregate>;
  save(task: TaskAggregate): Promise<void>;
}
  