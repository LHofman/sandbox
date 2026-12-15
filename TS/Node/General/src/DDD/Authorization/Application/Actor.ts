export default class Actor {
  constructor(
    public readonly userId: string,
    public readonly role: 'admin' | 'user',
    public readonly projects: {
      projectId: string;
      role: 'manager' | 'contributor';
    }[],
  ) {}

  isProjectManager(projectId: string): boolean {
    return this.projects.some(
      (project) => project.projectId === projectId && project.role === 'manager'
    );
  }
}
