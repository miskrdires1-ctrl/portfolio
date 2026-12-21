import { requireAdmin } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { AdminShell } from '@/components/admin/admin-shell';

export const dynamic = 'force-dynamic';

export default async function AdminDashboardLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();
  const unread = await prisma.contactMessage.count({ where: { status: 'NEW' } }).catch(() => 0);
  return (
    <AdminShell admin={{ name: admin.name, email: admin.email }} unread={unread}>
      {children}
    </AdminShell>
  );
}
