"use client";

import { useMemo, useState } from "react";
import {
  Building2,
  Mail,
  UserCheck,
  UserPlus,
  UsersRound,
  Users as UsersIcon,
} from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ConfirmDialog, Modal } from "@/components/ui/modal";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/components/ui/page-header";
import { Select } from "@/components/ui/select";
import { Table, TBody, Td, Th, THead, Tr } from "@/components/ui/table";
import { Tabs } from "@/components/ui/tabs";
import { useToast } from "@/components/ui/toast";
import { useTeams, useUsers } from "@/hooks/use-store";
import { CURRENT_USER } from "@/lib/constants";
import { formatDate, timeAgo } from "@/lib/format";
import { userService } from "@/services/userService";
import type { Team, User, UserRole, UserStatus } from "@/types/platform";

const ROLE_OPTIONS: UserRole[] = [
  "Finance Manager",
  "Accounts Executive",
  "Approver",
  "Viewer",
];

const STATUS_TONE: Record<UserStatus, "success" | "warning" | "neutral"> = {
  active: "success",
  invited: "warning",
  inactive: "neutral",
};

const STATUS_LABEL: Record<UserStatus, string> = {
  active: "Active",
  invited: "Invited",
  inactive: "Inactive",
};

export default function UsersTeamsPage() {
  const users = useUsers();
  const teams = useTeams();
  const { toast } = useToast();

  const [tab, setTab] = useState("users");
  const [inviteOpen, setInviteOpen] = useState(false);
  const [teamOpen, setTeamOpen] = useState(false);
  const [deactivateUser, setDeactivateUser] = useState<User | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  const counts = useMemo(() => userService.getSummaryCounts(users, teams), [users, teams]);

  const teamMap = useMemo(() => {
    const map = new Map<string, number>();
    for (const team of teams) map.set(team.name, 0);
    for (const user of users) {
      map.set(user.team, (map.get(user.team) ?? 0) + 1);
    }
    return map;
  }, [teams, users]);

  return (
    <div className="flex flex-col gap-6 p-4 sm:p-6">
      <PageHeader
        title="Users & Teams"
        subtitle="Invite teammates, manage roles and organise approval teams."
        actions={
          <>
            <Button variant="outline" onClick={() => setTeamOpen(true)}>
              <Building2 aria-hidden className="h-4 w-4" />
              New Team
            </Button>
            <Button onClick={() => setInviteOpen(true)}>
              <UserPlus aria-hidden className="h-4 w-4" />
              Invite User
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <Card>
          <CardContent className="flex items-center gap-4 p-5">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-navy-50">
              <UsersRound aria-hidden className="h-5 w-5 text-navy-700" />
            </span>
            <div className="flex flex-col">
              <span className="data-num text-2xl font-bold text-navy-900">{counts.total}</span>
              <span className="text-xs text-gray-500">Total Users</span>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-4 p-5">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-success-50">
              <UserCheck aria-hidden className="h-5 w-5 text-success-600" />
            </span>
            <div className="flex flex-col">
              <span className="data-num text-2xl font-bold text-navy-900">{counts.active}</span>
              <span className="text-xs text-gray-500">Active Users</span>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-4 p-5">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-purple-50">
              <UsersIcon aria-hidden className="h-5 w-5 text-purple-600" />
            </span>
            <div className="flex flex-col">
              <span className="data-num text-2xl font-bold text-navy-900">{counts.teams}</span>
              <span className="text-xs text-gray-500">Teams</span>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-4 p-5">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-warning-50">
              <Mail aria-hidden className="h-5 w-5 text-warning-600" />
            </span>
            <div className="flex flex-col">
              <span className="data-num text-2xl font-bold text-navy-900">{counts.pendingInvites}</span>
              <span className="text-xs text-gray-500">Pending Invites</span>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs
        value={tab}
        onChange={setTab}
        tabs={[
          { value: "users", label: "Users", count: users.length },
          { value: "teams", label: "Teams", count: teams.length },
        ]}
      />

      {tab === "users" ? (
        <Card>
          <CardContent className="p-0">
            <Table>
              <THead>
                <Tr>
                  <Th>User</Th>
                  <Th>Role</Th>
                  <Th>Team</Th>
                  <Th>Status</Th>
                  <Th>Last Active</Th>
                  <Th>2FA</Th>
                  <Th className="text-right">Actions</Th>
                </Tr>
              </THead>
              <TBody>
                {users.map((user) => {
                  const isSelf = user.email === CURRENT_USER.email;
                  return (
                    <Tr key={user.id}>
                      <Td>
                        <div className="flex items-center gap-3">
                          <Avatar initials={user.avatarInitials} size="sm" />
                          <div className="flex flex-col">
                            <span className="flex items-center gap-2 font-medium text-navy-900">
                              {user.name}
                              {isSelf ? (
                                <Badge tone="info">You</Badge>
                              ) : null}
                            </span>
                            <span className="text-xs text-gray-500">{user.email}</span>
                          </div>
                        </div>
                      </Td>
                      <Td>{user.role}</Td>
                      <Td>{user.team}</Td>
                      <Td>
                        <Badge tone={STATUS_TONE[user.status]} dot>
                          {STATUS_LABEL[user.status]}
                        </Badge>
                      </Td>
                      <Td>{user.lastActive === "—" ? "—" : timeAgo(user.lastActive)}</Td>
                      <Td>
                        <Badge tone={user.twoFactorEnabled ? "success" : "neutral"}>
                          {user.twoFactorEnabled ? "On" : "Off"}
                        </Badge>
                      </Td>
                      <Td className="text-right">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-danger-600 hover:bg-danger-50"
                          disabled={isSelf || user.status !== "active"}
                          title={isSelf ? "You can't deactivate your own account" : undefined}
                          onClick={() => setDeactivateUser(user)}
                        >
                          Deactivate
                        </Button>
                      </Td>
                    </Tr>
                  );
                })}
              </TBody>
            </Table>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {teams.map((team) => (
            <Card key={team.id}>
              <CardContent className="flex flex-col gap-2 p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-navy-50">
                      <Building2 aria-hidden className="h-5 w-5 text-navy-700" />
                    </span>
                    <div className="flex flex-col">
                      <span className="text-sm font-semibold text-navy-900">{team.name}</span>
                      <span className="text-xs text-gray-500">{team.description}</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-4 border-t border-gray-100 pt-3 text-xs text-gray-500">
                  <span>
                    <span className="data-num font-semibold text-navy-900">{teamMap.get(team.name) ?? 0}</span>{" "}
                    members
                  </span>
                  <span>Created {formatDate(team.createdAt)}</span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <InviteUserModal
        open={inviteOpen}
        onClose={() => setInviteOpen(false)}
        teams={teams}
        onInvited={(user) => {
          setInviteOpen(false);
          setTab("users");
          toast({
            variant: "success",
            title: "Invite sent",
            description: `${user.name} was invited to ${user.team}.`,
          });
        }}
      />

      <CreateTeamModal
        open={teamOpen}
        onClose={() => setTeamOpen(false)}
        onCreate={(team: Team) => {
          setTeamOpen(false);
          setTab("teams");
          toast({ variant: "success", title: "Team created", description: `${team.name} is ready for members.` });
        }}
      />

      <ConfirmDialog
        open={deactivateUser !== null}
        onClose={() => setDeactivateUser(null)}
        loading={busy !== null}
        onConfirm={async () => {
          if (!deactivateUser) return;
          setBusy(deactivateUser.id);
          try {
            await userService.deactivateUser(deactivateUser.id);
            toast({
              variant: "warning",
              title: "User deactivated",
              description: `${deactivateUser.name} can no longer sign in (demo).`,
            });
          } catch (error) {
            toast({
              variant: "error",
              title: "Deactivation failed",
              description: error instanceof Error ? error.message : "Please try again.",
            });
          } finally {
            setBusy(null);
            setDeactivateUser(null);
          }
        }}
        title="Deactivate user?"
        description={
          deactivateUser
            ? `${deactivateUser.name} will lose access immediately. This action is recorded in the audit log.`
            : ""
        }
        confirmLabel="Deactivate"
        tone="danger"
      />
    </div>
  );
}

function InviteUserModal({
  open,
  onClose,
  teams,
  onInvited,
}: {
  open: boolean;
  onClose: () => void;
  teams: Team[];
  onInvited: (user: User) => void;
}) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<UserRole>("Viewer");
  const [team, setTeam] = useState(teams[0]?.name ?? "Finance Team");
  const [busy, setBusy] = useState(false);
  const { toast } = useToast();

  const valid = name.trim().length > 1 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  const submit = async () => {
    if (!valid) return;
    setBusy(true);
    try {
      const user = await userService.inviteUser({ name: name.trim(), email: email.trim(), role, team });
      setName("");
      setEmail("");
      setRole("Viewer");
      onInvited(user);
    } catch (error) {
      toast({
        variant: "error",
        title: "Invite failed",
        description: error instanceof Error ? error.message : "Please try again.",
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Invite a teammate"
      description="They'll receive an email invitation to join Invoice Sheriff."
    >
      <div className="flex flex-col gap-4">
        <Input label="Full name" placeholder="e.g. Nurul Aisyah" value={name} onChange={(e) => setName(e.target.value)} />
        <Input
          label="Work email"
          type="email"
          placeholder="name@invoicesheriff.io"
          value={email}
          error={email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? "Enter a valid email address." : undefined}
          onChange={(e) => setEmail(e.target.value)}
        />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Select
            label="Role"
            value={role}
            onChange={(e) => setRole(e.target.value as UserRole)}
            options={ROLE_OPTIONS.map((r) => ({ value: r, label: r }))}
          />
          <Select
            label="Team"
            value={team}
            onChange={(e) => setTeam(e.target.value)}
            options={teams.map((t) => ({ value: t.name, label: t.name }))}
          />
        </div>
        <div className="flex justify-end gap-3 border-t border-gray-100 pt-4">
          <Button variant="outline" onClick={onClose} disabled={busy}>
            Cancel
          </Button>
          <Button onClick={submit} loading={busy} disabled={!valid}>
            Send Invite
          </Button>
        </div>
      </div>
    </Modal>
  );
}

function CreateTeamModal({
  open,
  onClose,
  onCreate,
}: {
  open: boolean;
  onClose: () => void;
  onCreate: (team: Team) => void;
}) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [busy, setBusy] = useState(false);
  const { toast } = useToast();

  const submit = async () => {
    if (name.trim().length < 2) return;
    setBusy(true);
    try {
      const team = await userService.createTeam(name.trim(), description.trim());
      setName("");
      setDescription("");
      onCreate(team);
    } catch (error) {
      toast({
        variant: "error",
        title: "Could not create team",
        description: error instanceof Error ? error.message : "Please try again.",
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Create a team"
      description="Teams group users by function — finance, procurement, IT and more."
    >
      <div className="flex flex-col gap-4">
        <Input label="Team name" placeholder="e.g. Accounts Payable" value={name} onChange={(e) => setName(e.target.value)} />
        <Input
          label="Description"
          placeholder="What is this team responsible for?"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
        <div className="flex justify-end gap-3 border-t border-gray-100 pt-4">
          <Button variant="outline" onClick={onClose} disabled={busy}>
            Cancel
          </Button>
          <Button onClick={submit} loading={busy} disabled={name.trim().length < 2}>
            Create Team
          </Button>
        </div>
      </div>
    </Modal>
  );
}