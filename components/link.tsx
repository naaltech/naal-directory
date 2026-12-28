// href alan site içi bağlantı: Carbon'un as={Link} kullandığı bileşenler adresi href olarak geçirir.
import { Link as RouterLink, type LinkProps } from "react-router";

export function Link({ href, ...props }: Omit<LinkProps, "to"> & { href: string }) {
  return <RouterLink to={href} {...props} />;
}
