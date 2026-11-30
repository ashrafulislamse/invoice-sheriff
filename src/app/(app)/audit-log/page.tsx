import { AuditLogContent } from "./audit-log-content";

interface AuditLogPageProps {
  searchParams: Promise<{ search?: string }>;
}

export default async function AuditLogPage({ searchParams }: AuditLogPageProps) {
  const { search = "" } = await searchParams;
  return <AuditLogContent initialSearch={search} />;
}