import { useLoaderData, type LoaderFunctionArgs } from "react-router";
import { InlineNotification, Tile } from "@carbon/react";
import { LinkButton } from "@/components/link-button.tsx";
import { PageHeader } from "@/components/page-header.tsx";
import { requireUser } from "@/lib/auth/server.ts";
import { scanCleanup, type CleanupScan } from "@/lib/cleanup.ts";
import { getDb } from "@/lib/db.ts";
import { leaverCandidates } from "@/lib/leavers.ts";
import { pageMeta } from "@/lib/page-meta.ts";
import { searchParams } from "@/lib/request.ts";
import { CleanupForm } from "./cleanup-form.tsx";

export const meta = pageMeta("Temizlik");

export async function loader({ request }: LoaderFunctionArgs) {
  const user = requireUser();
  const db = getDb();
  let scan: CleanupScan | undefined;
  let error: string | undefined;
  if (searchParams(request).tara) {
    try {
      scan = await scanCleanup(db);
    } catch (e) {
      error = (e as Error).message;
    }
  }
  return {
    canEdit: user.role !== "VIEWER",
    leavers: leaverCandidates(db).rows.length,
    scan,
    error,
    // Her taramanın adresi farklı: düğme aynı sayfadayken de yeniden tarar
    scanHref: `/temizlik?tara=${Date.now()}`,
  };
}

export default function CleanupPage() {
  const { canEdit, leavers, scan, error, scanHref } = useLoaderData<typeof loader>();

  return (
    <div className="mx-auto max-w-7xl">
      <PageHeader
        title="Temizlik"
        description="Sınıflar değiştikçe boş kalan şube OU'ları ve kullanılmayan sınıf grupları. Tarama Google'ı sadece okur; silme seçilenler için kuyruktan yapılır."
        actions={<LinkButton href={scanHref}>{scan ? "Yeniden tara" : "Google'ı tara"}</LinkButton>}
      />
      {leavers > 0 && (
        <div className="mb-6">
          <InlineNotification
            kind="warning"
            lowContrast
            hideCloseButton
            title={`Önce ${leavers} ayrılan adayını onaylayın`}
            subtitle="Mezun / nakil olarak işaretlenmemiş öğrenciler eski şube OU'larında durduğu için o OU'lar boş görünmez."
          />
        </div>
      )}
      {error && (
        <div className="mb-6">
          <InlineNotification kind="error" lowContrast hideCloseButton title="Taranamadı" subtitle={error} />
        </div>
      )}
      {scan ? (
        <CleanupForm key={scan.scannedAt} scan={scan} canEdit={canEdit} />
      ) : (
        !error && (
          <Tile>
            <p className="text-sm text-secondary">
              Taramada Google&apos;daki OU, kullanıcı ve grup listeleri okunur (hiçbir şey değişmez). Ardından boş olanları
              seçip silme işlerini kuyruğa alabilirsiniz. Sadece şube OU&apos;ları (/Ogrenciler/9/9-F gibi) silinebilir;
              sınıf seviyesi ve üst OU&apos;lar (/Ogrenciler, /Mezunlar, /Nakil, /Kulupler, /Ogretmenler) hiçbir zaman
              silinmez.
            </p>
          </Tile>
        )
      )}
    </div>
  );
}
