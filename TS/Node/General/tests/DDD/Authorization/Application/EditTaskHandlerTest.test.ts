import { describe } from 'node:test';
import EditTaskHandler from '../../../../src/DDD/Authorization/Application/EditTaskHandler';
import TaskAggregate from '../../../../src/DDD/Authorization/Domain/TaskAggregate';
import TaskAccessRules from '../../../../src/DDD/Authorization/Application/TaskAccessRules';
import type EditTaskCommand from '../../../../src/DDD/Authorization/Application/EditTaskCommand';
import Actor from '../../../../src/DDD/Authorization/Application/Actor';

const mockTask = TaskAggregate.reconstitute(
  '1',
  'Old Title',
  'Old Description',
  'pending',
  'project1',
  'user1'
);
const mockTaskRepository = {
  findById: jest.fn().mockResolvedValue(mockTask),
  save: jest.fn(),
};
const mockTeamRepository = {
  isTeamMemberOf: jest.fn().mockResolvedValue(true),
};
const taskEditPolicy = new TaskAccessRules(mockTeamRepository);
const editTaskHandler = new EditTaskHandler(mockTaskRepository, taskEditPolicy);
    
describe('EditTaskHandler', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('admin should be allowed to edit a task', async () => {
    const adminActor = new Actor('admin1', 'admin', []);
    await verifyEditTaskWithActor(adminActor, true);
  });

  it('assigned user should be allowed to edit a task', async () => {
    const assignedUserActor = new Actor('user1', 'user', []);
    await verifyEditTaskWithActor(assignedUserActor, true);
  });

  it('project manager should be allowed to edit a task if the assigned user is in their team', async () => {
    const projectManagerActor = new Actor('pm1', 'user', [{ projectId: 'project1', role: 'manager' }]);
    await verifyEditTaskWithActor(projectManagerActor, true);
  });

  it('project manager should not be allowed to edit a task if they are a contributor on the project', async () => {
    const projectManagerActor = new Actor('pm1', 'user', [{ projectId: 'project1', role: 'contributor' }]);
    await verifyEditTaskWithActor(projectManagerActor, false);
  });

  it('project manager should not be allowed to edit a task if the assigned user is not in their team', async () => {
    mockTeamRepository.isTeamMemberOf.mockResolvedValueOnce(false);
    const projectManagerActor = new Actor('pm1', 'user', [{ projectId: 'project1', role: 'manager' }]);
    await verifyEditTaskWithActor(projectManagerActor, false);
  });

  it('manager of team member should not be allowed to edit a task if they are not a project manager of the project', async () => {
    const managerActor = new Actor('manager1', 'user', [ { projectId: 'project2', role: 'manager' } ]);
    await verifyEditTaskWithActor(managerActor, false);
  });

  it('regular user should not be allowed to edit a task they are not assigned to', async () => {
    const regularUserActor = new Actor('user2', 'user', []);
    await verifyEditTaskWithActor(regularUserActor, false);
  });

  const verifyEditTaskWithActor = async (actor: Actor, shouldSucceed: boolean) => {
    const command: EditTaskCommand = {
      actor,
      id: '1',
      title: 'New Title',
      description: 'New Description',
    };

    if (shouldSucceed) {
      await expect(editTaskHandler.handle(command)).resolves.not.toThrow();
    } else {
      await expect(editTaskHandler.handle(command)).rejects.toThrow('Unauthorized to edit this task');
    }
  }
});