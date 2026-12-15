import type Actor from './Actor';

export default class EditTaskCommand {
  constructor(
    public actor: Actor,
    public id: string,
    public title: string,
    public description: string
  ) {}
}
