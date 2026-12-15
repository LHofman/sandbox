import { describe } from 'node:test';
import TasksQueryHandler from '../../../../src/DDD/Authorization/Application/TasksQueryHandler';
import TaskAccessRules from '../../../../src/DDD/Authorization/Application/TaskAccessRules';
import TaskDTO from '../../../../src/DDD/Authorization/Application/TaskDTO';
import Actor from '../../../../src/DDD/Authorization/Application/Actor';

const allTasks = [
  new TaskDTO('Task 1', 'Desc 1', 'pending', 'project1', 'user1'),
  new TaskDTO('Task 2', 'Desc 2', 'done', 'project1', 'user2'),
  new TaskDTO('Task 3', 'Desc 3', 'pending', 'project2', 'user3'),
];

const mockTaskQuery = {
  findAll: jest.fn().mockResolvedValue(allTasks),
};
const mockTeamRepository = {
  isTeamMemberOf: jest.fn().mockResolvedValue(true),
  getTeamMembersOf: jest.fn().mockResolvedValue(['user1', 'user2']),
};
const taskAccessRules = new TaskAccessRules(mockTeamRepository);
const handler = new TasksQueryHandler(mockTaskQuery, taskAccessRules);

describe('TasksQueryHandler', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockTaskQuery.findAll.mockResolvedValue(allTasks);
    mockTeamRepository.getTeamMembersOf.mockResolvedValue(['user1', 'user2']);
  });

  it('admin should query with no scope restrictions', async () => {
    const actor = new Actor('admin1', 'admin', []);
    await handler.handle({ actor });

    expect(mockTaskQuery.findAll).toHaveBeenCalledWith(
      expect.objectContaining({ scope: {} })
    );
  });

  it('regular user should only see tasks assigned to them', async () => {
    const actor = new Actor('user1', 'user', []);
    await handler.handle({ actor });

    expect(mockTaskQuery.findAll).toHaveBeenCalledWith(
      expect.objectContaining({
        scope: {
          projectIds: [],
          assignedUserIds: ['user1'],
          assignedUserIdsPerProject: {},
        },
      })
    );
  });

  it('project manager should see their own tasks and team member tasks for managed projects', async () => {
    const actor = new Actor('pm1', 'user', [{ projectId: 'project1', role: 'manager' }]);
    await handler.handle({ actor });

    expect(mockTaskQuery.findAll).toHaveBeenCalledWith(
      expect.objectContaining({
        scope: {
          projectIds: ['project1'],
          assignedUserIds: ['pm1'],
          assignedUserIdsPerProject: { project1: ['user1', 'user2'] },
        },
      })
    );
  });

  it('project contributor should not get manager-level scope for that project', async () => {
    const actor = new Actor('user1', 'user', [{ projectId: 'project1', role: 'contributor' }]);
    await handler.handle({ actor });

    expect(mockTaskQuery.findAll).toHaveBeenCalledWith(
      expect.objectContaining({
        scope: {
          projectIds: [],
          assignedUserIds: ['user1'],
          assignedUserIdsPerProject: {},
        },
      })
    );
  });

  it('manager of multiple projects should get scope for all managed projects', async () => {
    mockTeamRepository.getTeamMembersOf
      .mockResolvedValueOnce(['user1'])
      .mockResolvedValueOnce(['user3']);

    const actor = new Actor('pm1', 'user', [
      { projectId: 'project1', role: 'manager' },
      { projectId: 'project2', role: 'manager' },
    ]);
    await handler.handle({ actor });

    expect(mockTaskQuery.findAll).toHaveBeenCalledWith(
      expect.objectContaining({
        scope: {
          projectIds: ['project1', 'project2'],
          assignedUserIds: ['pm1'],
          assignedUserIdsPerProject: {
            project1: ['user1'],
            project2: ['user3'],
          },
        },
      })
    );
  });

  it('manager with no team members should still get project in scope', async () => {
    mockTeamRepository.getTeamMembersOf.mockResolvedValueOnce([]);

    const actor = new Actor('pm1', 'user', [{ projectId: 'project1', role: 'manager' }]);
    await handler.handle({ actor });

    expect(mockTaskQuery.findAll).toHaveBeenCalledWith(
      expect.objectContaining({
        scope: {
          projectIds: ['project1'],
          assignedUserIds: ['pm1'],
          assignedUserIdsPerProject: { project1: [] },
        },
      })
    );
  });
});
