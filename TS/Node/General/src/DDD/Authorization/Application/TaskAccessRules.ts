import type TeamRepository from '../Domain/Repository/TeamRepository';
import type TaskAggregate from '../Domain/TaskAggregate';
import type Actor from './Actor';
import type { TaskAccessScope } from './TaskQuery';

export default class TaskAccessRules {
  constructor(
    private readonly teamRepository: TeamRepository,
  ) {}

  async canEdit(actor: Actor, task: TaskAggregate): Promise<boolean> {
    if (actor.role === 'admin') {
      return true;
    }

    if (actor.userId === task.assignedUserId) {
      return true;
    }

    if (!actor.isProjectManager(task.projectId)) {
      return false;
    }

    const isTeamMember = await this.teamRepository.isTeamMemberOf(
      task.projectId,
      actor.userId,
      task.assignedUserId,
    );
    return isTeamMember;
  }

  async toQueryScope(actor: Actor): Promise<TaskAccessScope> {
    if (actor.role === 'admin') {
      return {};
    }

    const projectIds = actor.projects
      .filter(project => actor.isProjectManager(project.projectId))
      .map(project => project.projectId);

    const entries = await Promise.all(
      projectIds.map(async projectId => {
        const userIds = await this.teamRepository.getTeamMembersOf(
          projectId,
          actor.userId
        );
        return [projectId, userIds] as const;
      })
    );

    return {
      projectIds,
      assignedUserIds: [actor.userId],
      assignedUserIdsPerProject: Object.fromEntries(entries),
    };
  }
}