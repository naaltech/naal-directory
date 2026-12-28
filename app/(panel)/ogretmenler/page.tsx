import { useLoaderData, type LoaderFunctionArgs } from "react-router";
import { Link } from "@/components/link.tsx";
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableHeader,
  TableRow,
  TableToolbar,
  TableToolbarContent,
  Tag,
} from "@carbon/react";
import { LinkButton } from "@/components/link-button.tsx";
import { PageHeader } from "@/components/page-header.tsx";
import { UrlDropdown, UrlSearch } from "@/components/url-controls.tsx";
import { requireUser } from "@/lib/auth/server.ts";
import { getDb } from "@/lib/db.ts";
import { ENTITY_STATUS, formatDate, TEACHER_DUTY } from "@/lib/labels.ts";
import { listTeachers, teacherDomain } from "@/lib/teachers.ts";
import { pageMeta } from "@/lib/page-meta.ts";
import { searchParams } from "@/lib/request.ts";
import { AddTeachers } from "./add-teachers.tsx";

export const meta = pageMeta("Öğretmenler");

export function loader({ request }: LoaderFunctionArgs) {
  const user = requireUser();
  const { q, durum } = searchParams(request);
  const db = getDb();
  const left = durum === "LEFT";
  return { canEdit: user.role !== "VIEWER", q, left, rows: listTeachers(db, { q, left }), domain: teacherDomain(db).name };
}

export default function TeachersPage() {
  const { canEdit, q, left, rows, domain } = useLoaderData<typeof loader>();

  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader
        title="Öğretmenler"
        description={`Öğretmen hesapları ad.soyad@${domain} biçiminde açılır ve /Ogretmenler OU'suna yerleşir.`}
        actions={
          canEdit && (
            <div className="flex flex-wrap gap-2">
              <LinkButton href="/ogretmenler/sifreler" kind="tertiary" icon="password">
                Şifre listesi
              </LinkButton>
              <AddTeachers domain={domain} />
            </div>
          )
        }
      />
      <TableContainer title={`${rows.length} öğretmen`}>
        <TableToolbar aria-label="Filtreler">
          <TableToolbarContent className="!justify-start">
            <UrlSearch placeholder="Ad, branş veya e-posta" />
            <UrlDropdown name="durum" label="Durum" allLabel="Okuldaki öğretmenler" options={[{ value: "LEFT", label: "Ayrılanlar" }]} />
          </TableToolbarContent>
        </TableToolbar>
        <Table size="md" aria-label="Öğretmenler">
          <TableHead>
            <TableRow>
              <TableHeader>Ad Soyad</TableHeader>
              <TableHeader>Branş</TableHeader>
              <TableHeader>E-posta</TableHeader>
              <TableHeader>Durum</TableHeader>
              {left && <TableHeader>Ayrılış</TableHeader>}
            </TableRow>
          </TableHead>
          <TableBody>
            {rows.length === 0 && (
              <TableRow>
                <TableCell colSpan={5} className="py-8 text-center text-secondary">
                  {q ? "Aramaya uyan öğretmen yok." : left ? "Ayrılan öğretmen yok." : "Henüz öğretmen eklenmedi."}
                </TableCell>
              </TableRow>
            )}
            {rows.map((t) => {
              const st = ENTITY_STATUS[t.status] ?? { label: t.status, type: "gray" as const };
              return (
                <TableRow key={t.id}>
                  <TableCell>
                    <Link href={`/ogretmenler/${t.id}`} className="text-interactive hover:underline">
                      {t.first_name} {t.last_name}
                    </Link>
                    {t.duty !== "TEACHER" && (
                      <Tag type="purple" size="sm" className="ml-2">
                        {TEACHER_DUTY[t.duty]}
                      </Tag>
                    )}
                  </TableCell>
                  <TableCell>{t.branch ?? "—"}</TableCell>
                  <TableCell className="font-mono text-sm">{t.email}</TableCell>
                  <TableCell>
                    <Tag type={st.type} size="sm">
                      {st.label}
                    </Tag>
                  </TableCell>
                  {left && <TableCell>{formatDate(t.left_at)}</TableCell>}
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </TableContainer>
    </div>
  );
}
