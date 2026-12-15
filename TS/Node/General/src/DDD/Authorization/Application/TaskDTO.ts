export default class TaskDTO {
  constructor(
    public readonly title: string,
    public readonly description: string,
    public readonly status: string,
    public readonly projectId: string,
    public readonly assignedTo: string
  ) {}
}