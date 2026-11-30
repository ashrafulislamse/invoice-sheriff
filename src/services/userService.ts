/**
 * userService — mock users & teams management.
 */

import { mockTeams, mockUsers } from "@/mock-data/users";
import type { Team, User, UserRole } from "@/types/platform";
import { createStore, simulateLatency } from "@/lib/store";
import { generateId } from "@/lib/format";
import { api, apiEnabled } from "@/lib/api";
import { auditService } from "./auditService";
import { notificationService } from "./notificationService";

export const usersStore = createStore<User[]>(apiEnabled ? [] : mockUsers);
export const teamsStore = createStore<Team[]>(apiEnabled ? [] : mockTeams);

export const userService = {
  getUsers: (): User[] => usersStore.getSnapshot(),
  getUser: (id: string): User | undefined =>
    usersStore.getSnapshot().find((u) => u.id === id),
  getTeams: (): Team[] => teamsStore.getSnapshot(),

  /** API mode: pull users/teams from the backend. */
  async refresh(): Promise<void> {
    if (!apiEnabled) return;
    const [users, teams] = await Promise.all([
      api.get<User[]>("/api/users"),
      api.get<Team[]>("/api/teams"),
    ]);
    usersStore.set(() => users);
    teamsStore.set(() => teams);
  },

  getSummaryCounts: (usersSource?: User[], teamsSource?: Team[]) => {
    const users = usersSource ?? usersStore.getSnapshot();
    return {
      total: users.length,
      active: users.filter((u) => u.status === "active").length,
      teams: (teamsSource ?? teamsStore.getSnapshot()).length,
      pendingInvites: users.filter((u) => u.status === "invited").length,
    };
  },

  async inviteUser(input: {
    name: string;
    email: string;
    role: UserRole;
    team: string;
  }): Promise<User> {
    if (apiEnabled) {
      const user = await api.post<User>("/api/users/invite", input);
      await Promise.all([userService.refresh(), auditService.refresh(), notificationService.refresh()]);
      return user;
    }

    await simulateLatency(800);
    const user: User = {
      id: generateId("usr"),
      name: input.name,
      email: input.email,
      role: input.role,
      team: input.team,
      status: "invited",
      joinedAt: new Date().toISOString(),
      lastActive: "—",
      reportsTo: "Ashraful Islam",
      twoFactorEnabled: false,
      lastLogin: "—",
      avatarInitials: input.name
        .split(" ")
        .map((p) => p[0])
        .slice(0, 2)
        .join("")
        .toUpperCase(),
    };
    usersStore.set((prev) => [...prev, user]);
    auditService.addEvent({
      actor: "Ashraful Islam",
      action: "User invited",
      module: "User",
      description: `New user '${user.name}' invited to ${user.team} with role ${user.role}.`,
      status: "info",
    });
    notificationService.add({
      type: "user",
      title: "New user added",
      description: `${user.name} was invited to ${user.team} with role ${user.role}.`,
      module: "Users & Teams",
      link: "/users-teams",
    });
    return user;
  },

  async deactivateUser(id: string): Promise<void> {
    if (apiEnabled) {
      await api.post(`/api/users/${encodeURIComponent(id)}/deactivate`);
      await Promise.all([userService.refresh(), auditService.refresh()]);
      return;
    }

    await simulateLatency(700);
    const user = usersStore.getSnapshot().find((u) => u.id === id);
    if (!user) return;
    usersStore.set((prev) =>
      prev.map((u) => (u.id === id ? { ...u, status: "inactive" as const } : u))
    );
    auditService.addEvent({
      actor: "Ashraful Islam",
      action: "User deactivated",
      module: "User",
      description: `User '${user.name}' deactivated.`,
      status: "warning",
    });
  },

  async createTeam(name: string, description: string): Promise<Team> {
    if (apiEnabled) {
      const team = await api.post<Team>("/api/teams", { name, description });
      await Promise.all([userService.refresh(), auditService.refresh()]);
      return team;
    }

    await simulateLatency(700);
    const team: Team = {
      id: generateId("team"),
      name,
      description,
      members: 0,
      createdAt: new Date().toISOString(),
    };
    teamsStore.set((prev) => [...prev, team]);
    auditService.addEvent({
      actor: "Ashraful Islam",
      action: "Team created",
      module: "User",
      description: `Team '${name}' created.`,
      status: "info",
    });
    return team;
  },
};