import { useLoaderData } from "react-router";
import { CodeSnippet, Tile } from "@carbon/react";
import { PageHeader } from "@/components/page-header.tsx";
import { listAdmins } from "@/lib/auth/admins.ts";
import { requireUser } from "@/lib/auth/server.ts";
import { getDb, sqlDate } from "@/lib/db.ts";
import { pageMeta } from "@/lib/page-meta.ts";
import { AdminsTable } from "./admins-table.tsx";

export const meta = pageMeta("Yöneticiler");

export function loader() {
  const me = requireUser("ADMIN");
  return { meId: me.id, isSuper: me.role === "SUPER_ADMIN", admins: listAdmins(getDb()), now: sqlDate(new Date()) };
}

export default function AdminsPage() {
  const { meId, isSuper, admins, now } = useLoaderData<typeof loader>();

  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader
        title="Yöneticiler"
        description={
          isSuper
            ? "Yönetici ve görüntüleyici hesaplarını buradan ekleyip yönetebilir, süper yöneticiliği devredebilirsiniz."
            : "Yönetici hesaplarını sadece süper yönetici ekler ve değiştirir."
        }
      />

      <AdminsTable admins={admins} meId={meId} isSuper={isSuper} now={now} />

      <Tile className="mt-8">
        <h2 className="mb-2 text-lg">Roller</h2>
        <p className="mb-4 text-sm text-secondary">
          Süper yönetici: her şey ve yönetici hesapları · Yönetici: öğrenci, öğretmen, kulüp, içe aktarma ve
          senkronizasyon · Görüntüleyici: sadece okuma. Süper yönetici hesapları panelden değiştirilemez; süper
          yöneticilik devredilir. Son aktif süper yönetici silinemez veya pasifleştirilemez.
        </p>
        {isSuper && (
          <>
            <p className="mb-2 text-sm text-secondary">
              Panele erişim kalmadığında (ör. tek süper yöneticinin şifresi unutuldu) sunucuda komut satırından:
            </p>
            <CodeSnippet type="multi" feedback="Kopyalandı">
              {["npm run admin -- list", "npm run admin -- passwd <e-posta>", "npm run admin -- 2fa-off <e-posta>", "npm run admin -- role <e-posta> SUPER_ADMIN"].join(
                "\n",
              )}
            </CodeSnippet>
          </>
        )}
      </Tile>
    </div>
  );
}
