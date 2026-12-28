// Tarayıcıdan çağrılabilen bütün işlemler (lib/action-client.ts → lib/action-handler.ts)
import type { ActionFunctionArgs } from "react-router";
import * as panel from "@/app/(panel)/actions.server.ts";
import * as gruplar from "@/app/(panel)/gruplar/actions.server.ts";
import * as hesap from "@/app/(panel)/hesap/actions.server.ts";
import * as iceAktar from "@/app/(panel)/ice-aktar/actions.server.ts";
import * as kulupler from "@/app/(panel)/kulupler/actions.server.ts";
import * as ogrenciler from "@/app/(panel)/ogrenciler/actions.server.ts";
import * as ogretmenler from "@/app/(panel)/ogretmenler/actions.server.ts";
import * as senkronizasyon from "@/app/(panel)/senkronizasyon/actions.server.ts";
import * as temizlik from "@/app/(panel)/temizlik/actions.server.ts";
import * as yoneticiler from "@/app/(panel)/yoneticiler/actions.server.ts";
import * as login from "@/app/login/actions.server.ts";
import { handleAction, type ActionModules } from "@/lib/action-handler.ts";
import { getCurrentUser } from "@/lib/auth/server.ts";

const MODULES: ActionModules = {
  login: { actions: login, public: true },
  panel: { actions: panel },
  gruplar: { actions: gruplar },
  hesap: { actions: hesap },
  "ice-aktar": { actions: iceAktar },
  kulupler: { actions: kulupler },
  ogrenciler: { actions: ogrenciler },
  ogretmenler: { actions: ogretmenler },
  senkronizasyon: { actions: senkronizasyon },
  temizlik: { actions: temizlik },
  yoneticiler: { actions: yoneticiler },
};

export function action({ request, params }: ActionFunctionArgs) {
  return handleAction(request, params, MODULES, () => getCurrentUser() !== null);
}

export function loader() {
  return new Response(null, { status: 405 });
}
