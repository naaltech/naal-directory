import { index, layout, route, type RouteConfig } from "@react-router/dev/routes";

export default [
  route("healthz", "healthz/route.ts"),
  route("api/action/:module/:name", "api/action.ts"),

  route("login", "login/page.tsx"),
  route("login/dogrulama", "login/dogrulama/page.tsx"),
  route("login/sifremi-unuttum", "login/sifremi-unuttum/page.tsx"),
  route("login/yeni-sifre", "login/yeni-sifre/page.tsx"),
  route("login/eposta-onay", "login/eposta-onay/page.tsx"),

  layout("(panel)/layout.tsx", [
    index("(panel)/page.tsx"),
    route("ice-aktar", "(panel)/ice-aktar/page.tsx"),
    route("ice-aktar/:id", "(panel)/ice-aktar/[id]/page.tsx"),
    route("ogrenciler", "(panel)/ogrenciler/page.tsx"),
    route("ogrenciler/ayrilanlar", "(panel)/ogrenciler/ayrilanlar/page.tsx"),
    route("ogrenciler/:id", "(panel)/ogrenciler/[id]/page.tsx"),
    route("ogretmenler", "(panel)/ogretmenler/page.tsx"),
    route("ogretmenler/sifreler", "(panel)/ogretmenler/sifreler/page.tsx"),
    route("ogretmenler/:id", "(panel)/ogretmenler/[id]/page.tsx"),
    route("gruplar", "(panel)/gruplar/page.tsx"),
    route("gruplar/:id", "(panel)/gruplar/[id]/page.tsx"),
    route("siniflar", "(panel)/siniflar/page.tsx"),
    route("siniflar/:id", "(panel)/siniflar/[id]/page.tsx"),
    route("siniflar/:id/sifreler", "(panel)/siniflar/[id]/sifreler/page.tsx"),
    route("kulupler", "(panel)/kulupler/page.tsx"),
    route("kulupler/:id", "(panel)/kulupler/[id]/page.tsx"),
    route("senkronizasyon", "(panel)/senkronizasyon/page.tsx"),
    route("temizlik", "(panel)/temizlik/page.tsx"),
    route("yoneticiler", "(panel)/yoneticiler/page.tsx"),
    route("hesap", "(panel)/hesap/page.tsx"),
  ]),

  route("*", "not-found.tsx"),
] satisfies RouteConfig;
