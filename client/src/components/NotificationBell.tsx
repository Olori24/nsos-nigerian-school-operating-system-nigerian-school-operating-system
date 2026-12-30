import { Bell, Megaphone, X } from "@/components/icons";
import { useEffect, useRef, useState } from "react";

export type NotificationAnnouncement = {
  id: number;
  title: string;
  body: string;
  audience?: string;
  status?: string;
  publishedAt?: string | Date | null;
  createdAt?: string | Date | null;
};

export type NotificationPaymentUpdate = {
  id: number;
  decision?: string;
  amountClaimed?: string | number;
  createdAt?: string | Date | null;
  readAt?: string | Date | null;
  student?: { firstName?: string; lastName?: string } | null;
};

function formatDate(value?: string | Date | null) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-NG", { day: "numeric", month: "short", year: "numeric" });
}

export function NotificationBell({
  announcements,
  paymentUpdates = [],
  isLoading = false,
  onOpenCommunications,
}: {
  announcements: NotificationAnnouncement[];
  paymentUpdates?: NotificationPaymentUpdate[];
  isLoading?: boolean;
  onOpenCommunications: () => void;
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const unreadPayments = paymentUpdates.filter(item => !item.readAt);
  const count = announcements.length + unreadPayments.length;

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const openCommunications = () => {
    setOpen(false);
    onOpenCommunications();
  };

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen(value => !value)}
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-label={count ? `Open notifications, ${count} item${count === 1 ? "" : "s"}` : "Open notifications"}
        title="Notifications"
        className="relative grid h-11 w-11 place-items-center rounded-lg border border-[#d7deeb] bg-white text-[#0b2350] transition hover:border-[#b8860b] focus:outline-none focus:ring-2 focus:ring-[#0b6b4f]/30 dark:border-[#2c4774] dark:bg-[#0b2350] dark:text-white"
      >
        <Bell className="h-4 w-4" />
        {count > 0 && (
          <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-[#b8860b] px-1 text-[10px] font-bold tabular-nums text-white">
            {count > 9 ? "9+" : count}
          </span>
        )}
      </button>

      {open && (
        <section
          role="dialog"
          aria-label="Notifications"
          className="absolute right-0 top-[calc(100%+10px)] z-50 w-[min(92vw,380px)] overflow-hidden rounded-lg border border-[#d0d9e7] bg-white text-left shadow-xl dark:border-[#2c4774] dark:bg-[#07162f]"
        >
          <div className="flex items-center justify-between gap-3 border-b border-[#e2e8f2] px-4 py-3 dark:border-[#2c4774]">
            <div>
              <h2 className="text-sm font-semibold text-[#0b2350] dark:text-white">Notifications</h2>
              <p className="mt-0.5 text-xs text-[#5e77a0] dark:text-[#a9bce0]">
                {count ? `${count} item${count === 1 ? "" : "s"} for this school` : "School notices will appear here"}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close notifications"
              className="grid h-11 w-11 shrink-0 place-items-center rounded-lg text-[#5e77a0] hover:bg-[#f0f3f7] hover:text-[#0b2350] dark:text-[#a9bce0] dark:hover:bg-white/10 dark:hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="max-h-[min(60vh,420px)] overflow-y-auto">
            {isLoading ? (
              <p className="px-4 py-6 text-sm text-[#5e77a0] dark:text-[#a9bce0]">Loading notifications…</p>
            ) : count === 0 ? (
              <div className="px-4 py-6">
                <p className="text-sm font-semibold text-[#0b2350] dark:text-white">No notifications yet</p>
                <p className="mt-1 text-xs leading-5 text-[#5e77a0] dark:text-[#a9bce0]">
                  Announcements and payment updates for this school will show here.
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-[#e7edf5] dark:divide-[#223a66]">
                {unreadPayments.slice(0, 5).map(item => (
                  <li key={`payment-${item.id}`} className="px-4 py-3">
                    <p className="text-sm font-semibold text-[#0b2350] dark:text-white">
                      Payment evidence {item.decision === "accepted" ? "approved" : "reviewed"}
                    </p>
                    <p className="mt-1 text-xs leading-5 text-[#5e77a0] dark:text-[#a9bce0]">
                      {item.student ? `${item.student.firstName ?? ""} ${item.student.lastName ?? ""}`.trim() : "Linked learner"}
                      {formatDate(item.createdAt) ? ` · ${formatDate(item.createdAt)}` : ""}
                    </p>
                  </li>
                ))}
                {announcements.slice(0, 5).map(item => (
                  <li key={`announcement-${item.id}`} className="px-4 py-3">
                    <div className="flex items-start gap-2.5">
                      <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-md bg-[#eaf6f2] text-[#0b6b4f] dark:bg-white/10 dark:text-[#7fd6b8]">
                        <Megaphone className="h-4 w-4" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#0b2350] dark:text-white">{item.title}</p>
                        <p className="mt-1 line-clamp-2 text-xs leading-5 text-[#5e77a0] dark:text-[#a9bce0]">{item.body}</p>
                        <p className="mt-1 text-[11px] capitalize text-[#7b8fb3] dark:text-[#8fa5cc]">
                          {[item.audience, formatDate(item.publishedAt ?? item.createdAt)].filter(Boolean).join(" · ")}
                        </p>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <button
            type="button"
            onClick={openCommunications}
            className="flex min-h-12 w-full items-center justify-center border-t border-[#e2e8f2] bg-[#fbf8f1] px-4 text-sm font-semibold text-[#0b6b4f] hover:bg-[#f3ecdb] dark:border-[#2c4774] dark:bg-white/5 dark:text-[#7fd6b8] dark:hover:bg-white/10"
          >
            Open communications
          </button>
        </section>
      )}
    </div>
  );
}
