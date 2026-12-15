import { AdminText, useAdminLanguage } from "./AdminLanguage";
import { createContext, useContext, useRef, useState, type ReactNode, type RefObject } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import * as AlertDialog from "@radix-ui/react-alert-dialog";
import * as Dropdown from "@radix-ui/react-dropdown-menu";
import { Edit, Eye, Inbox, LoaderCircle, MoreHorizontal, Trash2, X } from "lucide-react";
import { isAxiosError } from "axios";
import { Skeleton } from "../ui/skeleton";

export function AdminPageHeader({ title, description, actions }: { title: string; description?: ReactNode; actions?: ReactNode }) {
  const { t } = useAdminLanguage();
  return <header className="admin-page-header">
    <div><h1 className="admin-page-title">{t(title)}</h1>{description && <div className="admin-page-description">{description}</div>}</div>
    {actions && <div className="admin-header-actions">{actions}</div>}
  </header>;
}

export function AdminEmptyState({ children }: { children: ReactNode }) {
  const { t } = useAdminLanguage();
  return <div className="admin-empty-state"><Inbox size={22} aria-hidden="true" /><p>{typeof children === "string" ? t(children) : children}</p></div>;
}

export function AdminLoading({ label = "Loading records" }: { label?: string }) {
  const { t } = useAdminLanguage();
  return <div role="status" className="admin-loading"><span className="sr-only">{t(label)}</span>
    <Skeleton className="h-9 w-full" /><Skeleton className="h-9 w-full" /><Skeleton className="h-9 w-full" />
  </div>;
}

export function AdminTableScroll({ label, children, className = "" }: { label: string; children: ReactNode; className?: string }) {
  const { t } = useAdminLanguage();
  return <div className={`admin-table-scroll ${className}`} role="region" aria-label={t(label)} tabIndex={0}>{children}</div>;
}

export function AdminFieldLabel({ children, required = true }: { children: ReactNode; required?: boolean }) {
  const { t } = useAdminLanguage();
  return <span>{typeof children === "string" ? t(children) : children}{required && <span className="admin-required-mark" aria-hidden="true"> *</span>}</span>;
}

export function AdminRowActions({ name, children, disabled = false }: { name: string; children: ReactNode; disabled?: boolean }) {
  const { t } = useAdminLanguage();
  return <Dropdown.Root modal={false}>
    <Dropdown.Trigger type="button" className="admin-icon-button admin-record-icon" aria-label={t("More actions") + " · " + name} title={t("More actions")} disabled={disabled}>
      <MoreHorizontal size={20} aria-hidden="true" />
    </Dropdown.Trigger>
    <Dropdown.Portal>
      <Dropdown.Content className="admin-theme admin-menu" align="end" sideOffset={6}>
        {children}
      </Dropdown.Content>
    </Dropdown.Portal>
  </Dropdown.Root>;
}

export function AdminRecordMenu({ name, onView, onEdit, onDelete, deleteLabel = "Delete", disabled = false }: {
  name: string; onView?: () => void; onEdit?: () => void; onDelete?: () => void; deleteLabel?: string; disabled?: boolean;
}) {
  const { t } = useAdminLanguage();
  return <AdminRowActions name={name} disabled={disabled}>
    {onView && <Dropdown.Item onSelect={() => window.requestAnimationFrame(onView)}><AdminText text={"View"} /> <Eye size={15} aria-hidden="true" /></Dropdown.Item>}
    {onEdit && <Dropdown.Item onSelect={() => window.requestAnimationFrame(onEdit)}><AdminText text={"Edit"} /> <Edit size={15} aria-hidden="true" /></Dropdown.Item>}
    {onDelete && <Dropdown.Item onSelect={() => window.requestAnimationFrame(onDelete)}>{t(deleteLabel)} <Trash2 size={15} aria-hidden="true" /></Dropdown.Item>}
  </AdminRowActions>;
}

type Confirmation = {
  name?: string;
  title?: string;
  description?: string;
  confirmLabel?: string;
  busyLabel?: string;
  action: () => void | Promise<void>;
};
const ConfirmContext = createContext<(request: Confirmation) => void>(() => {});

export function AdminConfirmations({ children }: { children: ReactNode }) {
  const { t } = useAdminLanguage();
  const [request, setRequest] = useState<Confirmation>();
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState("");
  const trigger = useRef<HTMLElement | null>(null);

  async function commit() {
    if (!request || busy) return;
    setBusy(true);
    setFailure("");
    try {
      await request.action();
      setRequest(undefined);
    } catch (error) {
      const message = isAxiosError(error) ? error.response?.data?.message : undefined;
      setFailure(typeof message === "string" ? message : "Couldn’t delete the record. Try again.");
    } finally {
      setBusy(false);
    }
  }

  return <ConfirmContext.Provider value={next => {
    trigger.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setFailure("");
    setRequest(next);
  }}>
    {children}
    <AlertDialog.Root open={Boolean(request)} onOpenChange={open => { if (!open && !busy) setRequest(undefined); }}>
      <AlertDialog.Portal>
        <AlertDialog.Overlay className="admin-modal-overlay admin-confirm-overlay" />
        <AlertDialog.Content className="admin-theme admin-modal admin-confirm" aria-busy={busy}
          onEscapeKeyDown={event => { if (busy) event.preventDefault(); }}
          onCloseAutoFocus={event => {
            event.preventDefault();
            (trigger.current?.isConnected ? trigger.current : document.getElementById("admin-main"))?.focus({ preventScroll: true });
          }}>
          <AlertDialog.Title>{request?.title ?? (request?.name ? t("Delete {name}?", { name: request.name }) : t("Delete this record?"))}</AlertDialog.Title>
          <AlertDialog.Description>{request?.description ?? t("This permanently removes the record.")}</AlertDialog.Description>
          {failure && <p className="admin-confirm-error" role="alert">{t(failure)}</p>}
          <div className="admin-header-actions">
            <AlertDialog.Cancel asChild><button type="button" disabled={busy} className="admin-button admin-button-outline"><AdminText text={"Cancel"} /></button></AlertDialog.Cancel>
            <button type="button" disabled={busy} className="admin-button admin-button-danger" onClick={() => void commit()}>
              {busy && <LoaderCircle size={16} aria-hidden="true" className="motion-safe:animate-spin" />}
              {busy ? request?.busyLabel ?? t("Deleting…") : request?.confirmLabel ?? t("Delete record")}
            </button>
          </div>
        </AlertDialog.Content>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  </ConfirmContext.Provider>;
}

export function useAdminConfirm() {
  return useContext(ConfirmContext);
}

export function AdminDialog({ title, children, onClose, variant = "modal", className = "", dirty = false, busy = false, closeButton = true, initialFocus }: {
  title: string; children: ReactNode | ((close: () => void) => ReactNode); onClose: () => void; variant?: "modal" | "sheet"; className?: string;
  dirty?: boolean; busy?: boolean; closeButton?: boolean; initialFocus?: RefObject<HTMLElement | null>;
}) {
  const { t } = useAdminLanguage();
  const [discard, setDiscard] = useState(false);
  const launchControl = useRef(document.activeElement instanceof HTMLElement ? document.activeElement : null);
  function close() {
    if (busy) return;
    if (dirty) setDiscard(true);
    else onClose();
  }

  return <Dialog.Root open onOpenChange={open => { if (!open) close(); }}>
    <Dialog.Portal>
      <Dialog.Overlay className="admin-modal-overlay" />
      <Dialog.Content className={`admin-theme admin-modal admin-modal-${variant} ${className}`} aria-describedby={undefined}
        onPointerDownOutside={event => event.preventDefault()}
        onOpenAutoFocus={event => {
          if (!initialFocus?.current) return;
          event.preventDefault();
          initialFocus.current.focus({ preventScroll: true });
        }}
        onCloseAutoFocus={event => {
          event.preventDefault();
          (launchControl.current?.isConnected ? launchControl.current : document.getElementById("admin-main"))?.focus({ preventScroll: true });
        }}>
        <Dialog.Title className="sr-only">{t(title)}</Dialog.Title>
        {closeButton && <Dialog.Close asChild><button type="button" className="admin-icon-button admin-modal-close" aria-label={t("Close")} disabled={busy}><X size={20} /></button></Dialog.Close>}
        {typeof children === "function" ? (children as (close: () => void) => ReactNode)(close) : children}
      </Dialog.Content>
    </Dialog.Portal>
    <AlertDialog.Root open={discard} onOpenChange={setDiscard}>
      <AlertDialog.Portal>
        <AlertDialog.Overlay className="admin-modal-overlay admin-confirm-overlay" />
        <AlertDialog.Content className="admin-theme admin-modal admin-confirm">
          <AlertDialog.Title><AdminText text={"Discard unsaved changes?"} /></AlertDialog.Title>
          <AlertDialog.Description><AdminText text={"Your edits will be lost when you close this editor."} /></AlertDialog.Description>
          <div className="admin-header-actions">
            <AlertDialog.Cancel asChild><button type="button" className="admin-button admin-button-outline"><AdminText text={"Keep editing"} /></button></AlertDialog.Cancel>
            <AlertDialog.Action asChild><button type="button" className="admin-button admin-button-danger" onClick={onClose}><AdminText text={"Discard changes"} /></button></AlertDialog.Action>
          </div>
        </AlertDialog.Content>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  </Dialog.Root>;
}
