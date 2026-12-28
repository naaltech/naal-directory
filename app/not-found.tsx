// Eşleşmeyen adresler. Rota olmasa React Router her biri için günlüğe hata izi yazar.
import { notFound } from "@/lib/request.ts";

export function loader() {
  return notFound();
}

export default function NotFound() {
  return null;
}
