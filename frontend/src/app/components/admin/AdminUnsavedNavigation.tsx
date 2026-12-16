import { useEffect } from "react";
import { useBlocker } from "react-router-dom";
import { AdminText } from "./AdminLanguage";
import { AdminDialog } from "./AdminPrimitives";

export function AdminUnsavedNavigation({ dirty, title, description }: { dirty: boolean; title: string; description: string }) {
  const departure = useBlocker(({ currentLocation, nextLocation }) =>
    dirty && currentLocation.pathname !== nextLocation.pathname);

  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  if (departure.state !== "blocked") return null;
  return <AdminDialog title={title} onClose={departure.reset} closeButton={false}>
    <div className="grid gap-4 p-5">
      <h2 className="text-lg font-bold"><AdminText text={title} /></h2>
      <p className="text-sm text-[var(--admin-muted)]"><AdminText text={description} /></p>
      <div className="admin-header-actions">
        <button type="button" className="admin-button admin-button-outline" onClick={departure.reset}><AdminText text={"Keep editing"} /></button>
        <button type="button" className="admin-button admin-button-danger" onClick={departure.proceed}><AdminText text={"Leave page"} /></button>
      </div>
    </div>
  </AdminDialog>;
}
