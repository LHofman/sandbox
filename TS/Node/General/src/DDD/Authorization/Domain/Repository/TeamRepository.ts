export default interface TeamRepository {
  isTeamMemberOf(
    projectId: string,
    userId1: string,
    userId2: string
  ): Promise<boolean>;

  getTeamMembersOf(projectId: string, userId: string): Promise<string[]>;
}