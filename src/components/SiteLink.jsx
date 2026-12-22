import { Link as RouterLink } from "react-router-dom";
import { pageHref } from "../pageHref";

export function Link({ to, ...props }) {
  return <RouterLink to={pageHref(to)} {...props} />;
}
