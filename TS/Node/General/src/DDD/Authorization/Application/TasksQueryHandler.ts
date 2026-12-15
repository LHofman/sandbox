import type Actor from './Actor';
import type TaskAccessRules from './TaskAccessRules';
import type TaskDTO from './TaskDTO';
import type TaskQuery from './TaskQuery';

interface TasksQuery {
  actor: Actor;
  projectId?: string;
  assignedUserId?: string;
  status?: string;
  sortBy?: 'title' | 'status' | 'assignedUserId';
  limit?: number;
  skip?: number;
}

export default class TasksQueryHandler {
  constructor(
    private readonly taskQuery: TaskQuery,
    private readonly taskAccessRules: TaskAccessRules,
  ) {}

  async handle(query: TasksQuery): Promise<TaskDTO[]> {
    const scope = await this.taskAccessRules.toQueryScope(query.actor);

    return this.taskQuery.findAll({
      projectId: query.projectId,
      assignedUserId: query.assignedUserId,
      status: query.status,
      sortBy: query.sortBy,
      limit: query.limit,
      skip: query.skip,
      scope,
    });
  }
}