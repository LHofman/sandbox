import type TaskDTO from './TaskDTO';

export interface TaskAccessScope {
  projectIds?: string[];
  assignedUserIds?: string[];
  assignedUserIdsPerProject?: Record<string, string[]>;
}

interface QueryParams {
  projectId?: string;
  assignedUserId?: string;
  status?: string;
  sortBy?: 'title' | 'status' | 'assignedUserId';
  limit?: number;
  skip?: number;
  scope?: TaskAccessScope;
}

export default interface TaskQuery {
  findAll(params: QueryParams): Promise<TaskDTO[]>;
}