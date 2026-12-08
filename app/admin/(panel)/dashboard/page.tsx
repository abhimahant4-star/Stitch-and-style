import type { Metadata } from "next";
import Link from "next/link";
import { Award, FileSpreadsheet, GraduationCap, Inbox, Plus, UserCheck, Users } from "lucide-react";
import { getDashboardData } from "@/services/dashboard.service";
import { PageHeader } from "@/components/admin/PageHeader";
import { ButtonLink } from "@/components/ui/Button";
import { Badge, EmptyState } from "@/components/ui/Feedback";
import { formatDate, initials } from "@/utils/format";

export const metadata: Metadata = { title: "Dashboard" };

const ACTIVITY_ICONS = { student: Users, certificate: Award, marksheet: FileSpreadsheet, enquiry: Inbox };

function timeAgo(iso: string) {
  const diff = (Date.now() - new Date(iso).getTime()) / 1000;
  if (diff < 60) return "just now";
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  if (diff < 86400 * 7) return `${Math.floor(diff / 86400)}d ago`;
  return formatDate(iso);
}

export default async function DashboardPage() {
  const { stats, recentStudents, activity } = await getDashboardData();
  const cards = [
    { label: "Total Students", value: stats.totalStudents, Icon: GraduationCap, href: "/admin/students" },
    { label: "Active Students", value: stats.activeStudents, Icon: UserCheck, href: "/admin/students" },
    { label: "Certificates", value: stats.totalCertificates, Icon: Award, href: "/admin/certificates" },
    { label: "Marksheets", value: stats.totalMarksheets, Icon: FileSpreadsheet, href: "/admin/marksheets" },
    { label: "Enquiries", value: stats.totalEnquiries, Icon: Inbox, href: "/admin/enquiries", note: stats.newEnquiries ? `${stats.newEnquiries} new` : undefined },
  ];

  return (
    <>
      <PageHeader
        title="Dashboard"
        description="An overview of your academy and boutique."
        actions={
          <>
            <ButtonLink href="/admin/students/new" size="sm" icon={<Plus className="size-4" />}>
              Add student
            </ButtonLink>
            <ButtonLink href="/admin/certificates/new" size="sm" variant="outline">
              Issue certificate
            </ButtonLink>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        {cards.map(({ label, value, Icon, href, note }) => (
          <Link key={label} href={href} className="card-lux group p-5 transition hover:-translate-y-0.5 hover:border-burgundy-200">
            <div className="flex items-center justify-between">
              <span className="grid size-10 place-items-center rounded-full bg-burgundy-50 text-burgundy-700 transition group-hover:bg-burgundy-700 group-hover:text-ivory-50">
                <Icon className="size-5" strokeWidth={1.7} />
              </span>
              {note && <Badge tone="New">{note}</Badge>}
            </div>
            <p className="mt-5 font-serif text-4xl text-charcoal-900">{value.toLocaleString("en-IN")}</p>
            <p className="mt-1 text-xs uppercase tracking-[0.15em] text-charcoal-500">{label}</p>
          </Link>
        ))}
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-5">
        <section className="card-lux lg:col-span-3">
          <div className="flex items-center justify-between border-b border-ivory-300 px-6 py-4">
            <h2 className="font-serif text-2xl">Recently registered students</h2>
            <Link href="/admin/students" className="text-sm text-burgundy-700 hover:underline">
              View all
            </Link>
          </div>
          {recentStudents.length === 0 ? (
            <EmptyState icon={<Users className="size-6" />} title="No students yet" description="Add your first student to get started." action={<ButtonLink href="/admin/students/new" size="sm">Add student</ButtonLink>} />
          ) : (
            <ul className="divide-y divide-ivory-300">
              {recentStudents.map((s) => (
                <li key={s.id}>
                  <Link href={`/admin/students/${s.id}`} className="flex items-center gap-4 px-6 py-3.5 transition hover:bg-ivory-100">
                    <span className="grid size-10 shrink-0 place-items-center rounded-full bg-burgundy-100 text-sm font-medium text-burgundy-800">{initials(s.fullName)}</span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium text-charcoal-900">{s.fullName}</p>
                      <p className="truncate text-xs text-charcoal-500">
                        {s.enrollmentNumber} · {s.courseName}
                      </p>
                    </div>
                    <div className="hidden text-right sm:block">
                      <Badge>{s.status}</Badge>
                      <p className="mt-1 text-xs text-charcoal-500">{formatDate(s.admissionDate)}</p>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="card-lux lg:col-span-2">
          <div className="border-b border-ivory-300 px-6 py-4">
            <h2 className="font-serif text-2xl">Recent activity</h2>
          </div>
          {activity.length === 0 ? (
            <EmptyState title="Nothing here yet" description="Activity will appear as you add records." />
          ) : (
            <ol className="relative space-y-1 px-6 py-4">
              {activity.map((a, i) => {
                const Icon = ACTIVITY_ICONS[a.type];
                return (
                  <li key={i}>
                    <Link href={a.href} className="flex gap-3 rounded-xl px-2 py-2.5 transition hover:bg-ivory-100">
                      <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-full bg-gold-100 text-gold-700">
                        <Icon className="size-4" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm text-charcoal-900">{a.title}</p>
                        <p className="truncate text-xs text-charcoal-500">{a.detail}</p>
                      </div>
                      <span className="shrink-0 text-xs text-charcoal-500">{timeAgo(a.at)}</span>
                    </Link>
                  </li>
                );
              })}
            </ol>
          )}
        </section>
      </div>
    </>
  );
}
