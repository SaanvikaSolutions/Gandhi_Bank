import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { ArrowLeft, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export interface NavigationItem {
  title: string;
  label?: ReactNode;
  path?: string;
  icon?: ReactNode;
  submenu?: NavigationItem[];
}

export function fitNavigationPanel(anchorLeft: number, anchorBottom: number, width: number, viewportWidth: number, viewportHeight: number, primaryWidth = width) {
  const gutter = 8;
  const primaryLeft = Math.max(gutter, Math.min(anchorLeft, viewportWidth - primaryWidth - gutter));
  const roomToRight = viewportWidth - primaryLeft - primaryWidth - gutter;
  const opensLeft = width - primaryWidth > roomToRight && primaryLeft - gutter > roomToRight;
  const panelLeft = opensLeft ? primaryLeft - (width - primaryWidth) : primaryLeft;
  return {
    offset: Math.max(gutter, Math.min(panelLeft, viewportWidth - width - gutter)) - anchorLeft,
    maxHeight: Math.max(0, viewportHeight - anchorBottom - gutter),
    opensLeft,
  };
}

const linkStyle = (active: boolean) => `flex min-h-11 items-center justify-between gap-3 rounded-md px-3 py-2.5 text-left text-sm leading-snug transition-colors ${active ? 'bg-brand-gold/20 font-semibold text-brand-navy' : 'text-slate-700 hover:bg-brand-cream-100 hover:text-brand-navy'}`;

export function DesktopNavigationMenu({ id, items, pathname, isPathActive, close }: {
  id: string;
  items: NavigationItem[];
  pathname: string;
  isPathActive: (path: string) => boolean;
  close: () => void;
}) {
  const [selected, setSelected] = useState<string>();
  const category = items.find(item => item.title === selected && item.submenu?.length);
  const hasCategory = Boolean(category);
  const panel = useRef<HTMLDivElement>(null);
  const primary = useRef<HTMLDivElement>(null);
  const links = useRef<HTMLDivElement>(null);
  const lastCategoryButton = useRef<HTMLButtonElement | null>(null);
  const pendingHover = useRef<number | undefined>(undefined);

  function cancelHover() {
    window.clearTimeout(pendingHover.current);
  }

  function previewCategory(title?: string, button?: HTMLButtonElement) {
    cancelHover();
    pendingHover.current = window.setTimeout(() => {
      lastCategoryButton.current = button ?? null;
      setSelected(title);
    }, 100);
  }

  useEffect(() => cancelHover, []);

  useLayoutEffect(() => {
    const menu = panel.current;
    const anchor = menu?.parentElement;
    const primaryPane = primary.current;
    if (!menu || !anchor || !primaryPane) return;
    function fit() {
      if (!menu || !anchor || !primaryPane) return;
      const { left, bottom } = anchor.getBoundingClientRect();
      const { offset, maxHeight, opensLeft } = fitNavigationPanel(left, bottom, menu.offsetWidth, document.documentElement.clientWidth, window.innerHeight, primaryPane.offsetWidth);
      menu.style.left = `${offset}px`;
      menu.style.maxHeight = `${maxHeight}px`;
      menu.style.flexDirection = opensLeft ? 'row-reverse' : 'row';
    }
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(anchor);
    observer.observe(menu);
    window.addEventListener('resize', fit);
    window.addEventListener('scroll', fit, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', fit);
      window.removeEventListener('scroll', fit);
    };
  }, [hasCategory]);

  useLayoutEffect(() => { if (links.current) links.current.scrollTop = 0; }, [category?.title]);

  function renderLink(item: NavigationItem, mainLevel = false) {
    return item.path && <Link key={item.path} to={item.path} onClick={close} aria-current={pathname === item.path ? 'page' : undefined}
      onPointerEnter={mainLevel ? event => { if (event.pointerType === 'mouse') previewCategory(); } : undefined}
      className={`${linkStyle(isPathActive(item.path))}${mainLevel && items.some(entry => entry.submenu?.length) && !isPathActive(item.path) ? ' font-medium' : ''}`}>{item.title}</Link>;
  }

  return <div ref={panel} id={id} className={`absolute left-0 top-full z-50 flex max-w-[calc(100vw-1rem)] overflow-hidden rounded-b-xl border-t-2 border-brand-gold bg-white shadow-xl ring-1 ring-brand-navy/10 ${category ? 'w-[32rem]' : 'w-64'}`}>
    <div ref={primary} className="w-64 max-w-full shrink-0 overflow-y-auto overscroll-contain p-2" role="group" aria-label="Menu links">
      {items.map(item => item.submenu?.length ? <button key={item.title} type="button" className={`${linkStyle(category?.title === item.title)} w-full`} aria-controls={category?.title === item.title ? `${id}-category` : undefined} aria-expanded={category?.title === item.title}
        onPointerEnter={event => { if (event.pointerType === 'mouse') previewCategory(item.title, event.currentTarget); }}
        onClick={event => {
          cancelHover();
          lastCategoryButton.current = event.currentTarget;
          setSelected(item.title);
          if (event.detail === 0) window.requestAnimationFrame(() => links.current?.querySelector('a')?.focus());
        }}>{item.title}<ChevronRight size={16} aria-hidden="true" className="shrink-0" /></button> : renderLink(item, true))}
    </div>
    {category && <div ref={links} id={`${id}-category`} className="min-w-0 flex-1 overflow-y-auto overscroll-contain bg-brand-cream-50 p-2 ring-1 ring-inset ring-brand-navy/10" role="group" aria-label={category.title}
      onPointerEnter={cancelHover}
      onKeyDown={event => {
        if (event.key !== 'Escape' || !lastCategoryButton.current) return;
        event.stopPropagation();
        lastCategoryButton.current.focus();
        setSelected(undefined);
      }}>
      <p className="px-3 pb-2 pt-1 text-xs font-semibold uppercase tracking-wide text-brand-gold-dark">{category.title}</p>
      {category.submenu?.map(item => renderLink(item))}
    </div>}
  </div>;
}

export function MobileNavigationMenu({ items, pathname, isActive, close, shortcuts, footer }: {
  items: NavigationItem[];
  pathname: string;
  isActive: (item: NavigationItem) => boolean;
  close: () => void;
  shortcuts: ReactNode;
  footer: ReactNode;
}) {
  const [group, setGroup] = useState<string>();
  const [category, setCategory] = useState<string>();
  const menu = items.find(item => item.title === group);
  const submenu = menu?.submenu?.find(item => item.title === category);
  const title = submenu?.title ?? menu?.title;
  const links = useRef<HTMLDivElement>(null);
  const back = useRef<HTMLButtonElement>(null);
  const destination = useRef<string | null>(null);

  useLayoutEffect(() => {
    if (!links.current) return;
    links.current.scrollTop = 0;
    if (destination.current) {
      Array.from(links.current.querySelectorAll('button')).find(button => button.dataset.section === destination.current)?.focus();
      destination.current = null;
    } else if (title) {
      back.current?.focus();
    }
  }, [title]);

  return <>
    {title && <div className="flex shrink-0 items-center gap-3 border-b border-brand-navy/10 bg-brand-cream-50 px-3 py-2 text-brand-navy">
      <button ref={back} type="button" className="inline-flex min-h-11 shrink-0 items-center gap-1 rounded px-2 text-sm font-semibold hover:bg-brand-cream-100" onClick={() => {
        destination.current = title;
        if (category) setCategory(undefined);
        else setGroup(undefined);
      }}><ArrowLeft size={16} aria-hidden="true" /> Back</button>
      <h2 className="min-w-0 break-words text-sm font-semibold">{title}</h2>
    </div>}
    <div ref={links} className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 py-3">
      {!menu && shortcuts}
      {(submenu?.submenu ?? menu?.submenu ?? items).map(item => item.submenu?.length ? (
        <button key={item.title} type="button" data-section={item.title} className={`${linkStyle(isActive(item))} w-full`} onClick={() => {
          if (menu) setCategory(item.title);
          else setGroup(item.title);
        }}><span className="flex min-w-0 items-center gap-2">{item.icon}{item.label ?? item.title}</span><ChevronRight size={16} aria-hidden="true" className="shrink-0" /></button>
      ) : item.path && (
        <Link key={item.path} to={item.path} onClick={close} aria-current={pathname === item.path ? 'page' : undefined} className={`${linkStyle(isActive(item))}${(submenu?.submenu ?? menu?.submenu)?.some(entry => entry.submenu?.length) && !isActive(item) ? ' font-medium' : ''}`}>
          <span className="flex min-w-0 items-center gap-2">{item.icon}{item.label ?? item.title}</span>
        </Link>
      ))}
      {!menu && footer}
    </div>
  </>;
}
