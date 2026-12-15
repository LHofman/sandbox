import type TaskAggregateRepository from '../Domain/Repository/TaskAggregateRepository';
import type EditTaskCommand from './EditTaskCommand';
import type TaskAccessRules from './TaskAccessRules';

export default class EditTaskHandler {
  constructor(
    private taskRepository: TaskAggregateRepository,
    private taskEditPolicy: TaskAccessRules,
  ) {}

  async handle(command: EditTaskCommand): Promise<void> {
    const task = await this.taskRepository.findById(command.id);

    if (!await this.taskEditPolicy.canEdit(command.actor, task)) {
      throw new Error('Unauthorized to edit this task');
    }

    task.edit(command.title, command.description);

    await this.taskRepository.save(task);
  }
}
