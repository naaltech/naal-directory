import { useLoaderData, type LoaderFunctionArgs } from "react-router";
import { requireUser } from "@/lib/auth/server.ts";
import { getDb } from "@/lib/db.ts";
import { formatDateTime } from "@/lib/format.ts";
import { confirmSeq, getImportBatch } from "@/lib/import/students.ts";
import { latestListYear, listYearProblem } from "@/lib/years.ts";
import { pageMeta } from "@/lib/page-meta.ts";
import { idParam, notFound } from "@/lib/request.ts";
import { Preview, type YearInfo } from "./preview.tsx";

export const meta = pageMeta("Önizleme");

export function loader({ params }: LoaderFunctionArgs) {
  const user = requireUser();
  const id = idParam(params.id);
  const db = getDb();
  const { batch, rows } = getImportBatch(db, id) ?? notFound();
  const latest = latestListYear(db);
  const listYear = batch.summary.year;
  const yearInfo: YearInfo = {
    latest: latest?.name,
    gap: latest && listYear ? listYear.start - latest.start : undefined,
    problem:
      batch.status !== "PARSED"
        ? undefined
        : listYear
          ? (listYearProblem(db, listYear.start) ?? undefined)
          : "Bu önizlemede eğitim yılı yok. Listeyi tekrar yükleyin.",
  };
  return {
    batch: {
      id: batch.id,
      fileName: batch.file_name,
      status: batch.status,
      createdAt: formatDateTime(batch.created_at),
      createdBy: batch.created_by_name,
      academicYear: batch.academic_year,
      summary: batch.summary,
    },
    rows,
    yearInfo,
    stale: batch.status === "PARSED" && (batch.summary.basisSeq ?? 0) !== confirmSeq(db),
    canEdit: user.role !== "VIEWER" && batch.status === "PARSED",
  };
}

export default function ImportPreviewPage() {
  const data = useLoaderData<typeof loader>();
  // Başka önizlemeye geçilirse düzenleme durumu taşınmaz
  return <Preview key={data.batch.id} {...data} />;
}
