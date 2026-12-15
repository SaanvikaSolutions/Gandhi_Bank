import { AdminText } from "./AdminLanguage";
import { useEffect, useId, useState } from "react";
import { Search } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAdminLanguage } from "./AdminLanguage";
import { adminNavigation } from "./AdminSidebar";

const pages = adminNavigation.flatMap(group => group.links.map(link => ({ ...link, section: group.label })));

export function AdminPageSearch() {
  const { t } = useAdminLanguage();
  const navigate = useNavigate();
  const listId = useId();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const search = query.trim().toLowerCase().replace(/\s+/g, " ");
  const terms = search ? search.split(" ") : [];
  const exactTitle = (title: string) => Number(title.toLowerCase() === search || t(title).toLowerCase() === search);
  const results = pages.filter(({ title, section, slug }) =>
    terms.every(term => `${title} ${section} ${slug} ${t(title)} ${t(section)}`.toLowerCase().includes(term)))
    .sort((left, right) => exactTitle(right.title) - exactTitle(left.title));
  const activeId = open && results[active] ? `${listId}-${results[active].slug}` : undefined;

  useEffect(() => {
    if (activeId) document.getElementById(activeId)?.scrollIntoView({ block: "nearest" });
  }, [activeId]);

  function goTo(slug: string) {
    setQuery("");
    setOpen(false);
    setActive(-1);
    void navigate(`/admin/${slug}`);
  }

  return <div className="admin-page-search">
    <div className="admin-page-search-field">
      <Search size={17} aria-hidden="true" />
      <input className="admin-control" placeholder={t("Search admin pages")} value={query} autoComplete="off"
        role="combobox" aria-label={t("Search admin pages")} aria-autocomplete="list" aria-controls={listId}
        aria-expanded={open} aria-activedescendant={activeId}
        onFocus={() => setOpen(true)} onClick={() => setOpen(true)}
        onBlur={() => { setOpen(false); setActive(-1); }}
        onChange={event => { setQuery(event.target.value); setOpen(true); setActive(0); }}
        onKeyDown={event => {
          if (event.nativeEvent.isComposing) return;
          if (event.key === "Escape" && open) {
            event.preventDefault();
            setOpen(false);
            setActive(-1);
          }
          if (["ArrowDown", "ArrowUp"].includes(event.key) && results.length) {
            event.preventDefault();
            const direction = event.key === "ArrowDown" ? 1 : -1;
            setActive(current => current < 0 ? (direction > 0 ? 0 : results.length - 1)
              : (current + direction + results.length) % results.length);
            setOpen(true);
          }
          if (event.key === "Enter" && open && results[active]) {
            event.preventDefault();
            goTo(results[active].slug);
          }
        }} />
    </div>
    <div className="admin-page-search-results" hidden={!open} onMouseDown={event => event.preventDefault()}>
      <ul id={listId} role="listbox" aria-label={t("Admin pages")}>
        {results.map(({ title, slug, icon: Icon }, index) => <li key={slug} id={`${listId}-${slug}`} role="option"
          aria-selected={index === active} onClick={() => goTo(slug)}>
          <Icon size={16} aria-hidden="true" /> {t(title)}
        </li>)}
      </ul>
      {!results.length && <p role="status" className="admin-page-search-empty"><AdminText text={"No matching pages."} /></p>}
    </div>
  </div>;
}
