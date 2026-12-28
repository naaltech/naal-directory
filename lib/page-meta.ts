import type { MetaDescriptor } from "react-router";

const SITE = "NAAL Hesap Yönetimi";

/** Sayfanın başlık ve meta etiketleri. noReferrer: adresteki ya da sayfadaki gizli bilgi başka siteye gitmesin. */
export function pageMeta(title?: string, { noReferrer = false } = {}): () => MetaDescriptor[] {
  return () => [
    { title: title ? `${title} · ${SITE}` : SITE },
    { name: "description", content: "Nevzat Ayaz Anadolu Lisesi Google Workspace hesap yönetimi" },
    { name: "robots", content: "noindex, nofollow" },
    ...(noReferrer ? [{ name: "referrer", content: "no-referrer" }] : []),
  ];
}
