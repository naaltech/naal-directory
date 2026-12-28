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
import { UrlDropdown, UrlPagination, UrlSearch } from "@/components/url-controls.tsx";
import { requireUser } from "@/lib/auth/server.ts";
import { listClasses } from "@/lib/classes.ts";
import { getDb } from "@/lib/db.ts";
import { ENTITY_STATUS, EXIT_REASON } from "@/lib/labels.ts";
import { listStudents } from "@/lib/students.ts";
import { pageMeta } from "@/lib/page-meta.ts";
import { searchParams } from "@/lib/request.ts";

export const meta = pageMeta("Öğrenciler");

const STATUS_OPTIONS = [
  { value: "ACTIVE", label: "Aktif" },
  { value: "PENDING", label: "Google'a gönderilecek" },
  { value: "ERROR", label: "Hatalı" },
  { value: "SUSPENDED", label: "Askıda" },
  { value: "LEFT", label: "Mezun / nakil" },
];

export function loader({ request }: LoaderFunctionArgs) {
  requireUser();
  const sp = searchParams(request);
  const db = getDb();
  const page = Number(sp.sayfa) || 1;
  const pageSize = [25, 50, 100, 250].includes(Number(sp.boyut)) ? Number(sp.boyut) : 50;
  const { rows, total } = listStudents(db, {
    q: sp.q,
    classId: Number(sp.sinif) || undefined,
    status: sp.durum,
    page,
    pageSize,
  });
  return {
    rows,
    total,
    page,
    pageSize,
    filtered: Boolean(sp.q || sp.sinif || sp.durum),
    classOptions: listClasses(db).map((c) => ({ value: String(c.id), label: c.name })),
  };
}

export default function StudentsPage() {
  const { rows, total, page, pageSize, filtered, classOptions } = useLoaderData<typeof loader>();

  return (
    <div className="mx-auto max-w-7xl">
      <PageHeader
        title="Öğrenciler"
        description="Öğrenci hesapları, şubeleri ve Google durumları. Yeni öğrenciler Liste içe aktar ekranından eklenir."
        actions={
          <LinkButton href="/ogrenciler/ayrilanlar">Ayrılanlar</LinkButton>
        }
      />

      <TableContainer>
        <TableToolbar>
          <TableToolbarContent className="justify-start!">
            <UrlSearch placeholder="Ad, okul no veya e-posta" />
            <UrlDropdown
              name="sinif"
              label="Şube"
              allLabel="Tüm şubeler"
              options={classOptions}
            />
            <UrlDropdown name="durum" label="Durum" allLabel="Okuldaki öğrenciler" options={STATUS_OPTIONS} />
          </TableToolbarContent>
        </TableToolbar>
        <Table aria-label="Öğrenciler" size="md">
          <TableHead>
            <TableRow>
              <TableHeader>Şube</TableHeader>
              <TableHeader>Okul no</TableHeader>
              <TableHeader>Ad Soyad</TableHeader>
              <TableHeader>E-posta</TableHeader>
              <TableHeader>Durum</TableHeader>
            </TableRow>
          </TableHead>
          <TableBody>
            {rows.length === 0 && (
              <TableRow>
                <TableCell colSpan={5} className="text-secondary">
                  {total === 0 && !filtered
                    ? "Henüz öğrenci yok. Liste içe aktarıp onaylayınca burada görünür."
                    : "Aramaya uyan öğrenci yok."}
                </TableCell>
              </TableRow>
            )}
            {rows.map((s) => {
              const st = ENTITY_STATUS[s.status] ?? { label: s.status, type: "gray" as const };
              return (
                <TableRow key={s.id}>
                  <TableCell>{s.class_name ?? "—"}</TableCell>
                  <TableCell className="tabular-nums">{s.school_no}</TableCell>
                  <TableCell>
                    <Link href={`/ogrenciler/${s.id}`} className="text-interactive hover:underline">
                      {s.first_name} {s.last_name}
                    </Link>
                  </TableCell>
                  <TableCell className="font-mono text-sm">{s.email}</TableCell>
                  <TableCell className="whitespace-nowrap">
                    <Tag type={st.type} size="sm">
                      {st.label}
                    </Tag>
                    {s.exit_reason && (
                      <Tag type="gray" size="sm">
                        {EXIT_REASON[s.exit_reason]}
                      </Tag>
                    )}
                    {s.is_officer ? (
                      <Tag type="purple" size="sm">
                        Kulüp görevlisi
                      </Tag>
                    ) : null}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
        <UrlPagination total={total} page={page} pageSize={pageSize} unit="öğrenci" />
      </TableContainer>
    </div>
  );
}
