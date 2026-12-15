export default class TaskAggregate {
  private constructor(
    private _id: string,
    private _title: string,
    private _description: string,
    private _status: 'pending' | 'in-progress' | 'completed',
    private _projectId: string,
    private _assignedUserId: string,
  ) {}

  public static reconstitute(
    id: string,
    title: string,
    description: string,
    status: 'pending' | 'in-progress' | 'completed',
    projectId: string,
    assignedUserId: string,
  ): TaskAggregate {
    return new TaskAggregate(
      id,
      title,
      description,
      status,
      projectId,
      assignedUserId
    );
  }

  public get projectId(): string {
    return this._projectId;
  }

  public get assignedUserId(): string {
    return this._assignedUserId;
  }

  public edit(title: string, description: string): void {
    this._title = title;
    this._description = description;
  }
}