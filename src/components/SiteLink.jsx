import { Link as RouterLink, useNavigate } from "react-router-dom";
import { pageHref } from "../pageHref";
import { canTurn, loadArticle, turnPage } from "../pageTurn";

export function Link({ to, onClick, ...props }) {
  const navigate = useNavigate();
  const href = pageHref(to);
  const guide = href.startsWith("/insights/") && href !== "/insights/";
  return (
    <RouterLink
      to={href}
      onPointerEnter={guide ? () => loadArticle().catch(() => {}) : undefined}
      onClick={(e) => {
        onClick?.(e);
        if (e.defaultPrevented || e.button || props.target) return;
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        const next = new URL(href, location.href);
        if (next.pathname === location.pathname || !canTurn()) return;
        e.preventDefault();
        turnPage(() => navigate(href), e.currentTarget);
      }}
      {...props}
    />
  );
}
