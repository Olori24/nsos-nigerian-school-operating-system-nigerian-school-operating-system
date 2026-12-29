import { useMemo, useState } from "react";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";
import { reunionGuestCsv, reunionInviteCsv, reunionInviteMessage } from "../../../shared/reunionCore";

const input = "min-h-11 w-full rounded-lg border border-[#dfe5df] bg-[#fbfcfa] px-3 text-base sm:text-sm";
const label = "grid gap-1.5 text-xs font-semibold text-[#43534c]";
const primary = "min-h-11 rounded-lg bg-[#0f5c4f] px-4 text-sm font-semibold text-white disabled:opacity-60";
const ghost = "min-h-10 rounded-lg border border-[#0f5c4f] px-3 text-sm font-semibold text-[#0f5c4f] disabled:opacity-60";

type EventDraft = {
  eventId?: string; title: string; cohortYear: string; date: string; time: string;
  venue: string; city: string; capacity: string; ticketPriceNgn: string;
  rsvpDeadline: string; description: string; status: "draft" | "published" | "cancelled" | "completed";
};

const emptyDraft: EventDraft = {
  title: "", cohortYear: "", date: "", time: "", venue: "", city: "",
  capacity: "", ticketPriceNgn: "0", rsvpDeadline: "", description: "", status: "draft",
};

function downloadCsv(name: string, csv: string) {
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  URL.revokeObjectURL(url);
}

const naira = (value: number) => `NGN ${Number(value || 0).toLocaleString("en-NG")}`;

export function ReunionManager({ schoolId, role }: { schoolId: number; role: string }) {
  const canManage = role === "owner" || role === "admin";
  const [draft, setDraft] = useState<EventDraft>(emptyDraft);
  const [openEventId, setOpenEventId] = useState<string | null>(null);
  const [rsvpStudent, setRsvpStudent] = useState("");
  const [rsvpStatus, setRsvpStatus] = useState("attending");
  const [rsvpGuests, setRsvpGuests] = useState("0");
  const utils = trpc.useUtils();
  const overview = trpc.nsos.ops.reunionOverview.useQuery({ schoolId }, { enabled: canManage });
  const refresh = () => utils.nsos.ops.reunionOverview.invalidate();
  const saveEvent = trpc.nsos.ops.saveReunionEvent.useMutation({
    onSuccess: async result => { toast.success(result.note); setDraft(emptyDraft); await refresh(); },
    onError: error => toast.error(error.message),
  });
  const saveRsvp = trpc.nsos.ops.saveReunionRsvp.useMutation({
    onSuccess: async result => { toast.success(result.note); await refresh(); },
    onError: error => toast.error(error.message),
  });
  const data = overview.data;
  const openEvent = useMemo(
    () => (data?.events ?? []).find((event: any) => event.eventId === openEventId) ?? null,
    [data, openEventId],
  );

  const editEvent = (event: any) => setDraft({
    eventId: event.eventId, title: event.title ?? "",
    cohortYear: event.cohortYear ? String(event.cohortYear) : "",
    date: event.date ?? "", time: event.time ?? "", venue: event.venue ?? "",
    city: event.city ?? "", capacity: event.capacity ? String(event.capacity) : "",
    ticketPriceNgn: String(event.ticketPriceNgn ?? 0),
    rsvpDeadline: event.rsvpDeadline ?? "", description: event.description ?? "",
    status: event.status ?? "draft",
  });

  const setStatus = (event: any, status: EventDraft["status"]) => saveEvent.mutate({
    schoolId, eventId: event.eventId,
    event: {
      title: event.title, cohortYear: event.cohortYear ?? null, date: event.date,
      time: event.time ?? undefined, venue: event.venue ?? undefined, city: event.city ?? undefined,
      capacity: event.capacity ?? null, ticketPriceNgn: event.ticketPriceNgn ?? 0,
      rsvpDeadline: event.rsvpDeadline ?? undefined, description: event.description ?? undefined, status,
    },
  });

  return (
    <section className="rounded-2xl border border-[#dfe5df] bg-white p-4 sm:p-6">
      <div>
        <h2 className="text-lg font-bold text-[#17382e]">Reunion manager</h2>
        <p className="mt-1 max-w-2xl text-sm text-[#62726a]">
          Plan cohort reunions from the alumni register. Invites go only to alumni who gave consent,
          RSVPs respect venue capacity with a waitlist, and check in is recorded on the day.
          Nothing sends automatically and no ticket payment is collected here.
        </p>
      </div>

      {!canManage ? (
        <p className="mt-4 rounded-lg bg-[#f1f4f0] p-4 text-sm text-[#43534c]">
          Reunion guest lists hold alumni contact details. Only the school owner and administrators can open them.
        </p>
      ) : overview.isLoading ? (
        <p className="mt-4 text-sm text-[#62726a]">Loading reunion manager...</p>
      ) : overview.isError ? (
        <p className="mt-4 rounded-lg bg-[#fdecea] p-4 text-sm text-[#8c352d]">{overview.error.message}</p>
      ) : data ? (
        <>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              ["Reunions", data.summary.events],
              ["Upcoming published", data.summary.upcoming],
              ["Attending seats", data.summary.attendingSeats],
              ["Waitlist", data.summary.waitlist],
              ["Maybe", data.summary.maybe],
              ["Declined", data.summary.declined],
              ["Checked in", data.summary.checkedIn],
              ["Expected ticket value", naira(data.summary.expectedTicketValueNgn)],
            ].map(([title, value]) => (
              <div key={String(title)} className="rounded-xl bg-[#f4f7f4] p-3">
                <p className="text-xl font-bold text-[#17382e]">{value}</p>
                <p className="text-xs font-semibold text-[#62726a]">{title}</p>
              </div>
            ))}
          </div>
          <p className="mt-3 text-xs text-[#62726a]">{data.summary.note}</p>

          <form
            className="mt-5 rounded-xl bg-[#f4f7f4] p-4"
            onSubmit={event => {
              event.preventDefault();
              saveEvent.mutate({
                schoolId, eventId: draft.eventId,
                event: {
                  title: draft.title,
                  cohortYear: draft.cohortYear ? Number(draft.cohortYear) : null,
                  date: draft.date, time: draft.time || undefined,
                  venue: draft.venue || undefined, city: draft.city || undefined,
                  capacity: draft.capacity ? Number(draft.capacity) : null,
                  ticketPriceNgn: Number(draft.ticketPriceNgn || 0),
                  rsvpDeadline: draft.rsvpDeadline || undefined,
                  description: draft.description || undefined, status: draft.status,
                },
              });
            }}
          >
            <h3 className="font-bold text-[#17382e]">{draft.eventId ? "Edit reunion" : "Create reunion"}</h3>
            <div className="mt-3 grid gap-3 sm:grid-cols-3">
              <label className={`${label} sm:col-span-2`}>Title
                <input className={input} value={draft.title} onChange={e => setDraft({ ...draft, title: e.target.value })} placeholder="Class of 2016 ten year reunion" required />
              </label>
              <label className={label}>Cohort graduation year
                <select className={input} value={draft.cohortYear} onChange={e => setDraft({ ...draft, cohortYear: e.target.value })}>
                  <option value="">All alumni</option>
                  {data.cohorts.map((cohort: any) => <option key={cohort.year} value={cohort.year}>Class of {cohort.year} ({cohort.count})</option>)}
                </select>
              </label>
              <label className={label}>Date
                <input className={input} type="date" value={draft.date} onChange={e => setDraft({ ...draft, date: e.target.value })} required />
              </label>
              <label className={label}>Start time
                <input className={input} type="time" value={draft.time} onChange={e => setDraft({ ...draft, time: e.target.value })} />
              </label>
              <label className={label}>RSVP deadline
                <input className={input} type="date" value={draft.rsvpDeadline} onChange={e => setDraft({ ...draft, rsvpDeadline: e.target.value })} />
              </label>
              <label className={label}>Venue
                <input className={input} value={draft.venue} onChange={e => setDraft({ ...draft, venue: e.target.value })} placeholder="School hall" />
              </label>
              <label className={label}>City
                <input className={input} value={draft.city} onChange={e => setDraft({ ...draft, city: e.target.value })} />
              </label>
              <label className={label}>Capacity seats
                <input className={input} type="number" min="1" max="10000" value={draft.capacity} onChange={e => setDraft({ ...draft, capacity: e.target.value })} placeholder="Blank means unlimited" />
              </label>
              <label className={label}>Ticket price NGN per seat
                <input className={input} type="number" min="0" value={draft.ticketPriceNgn} onChange={e => setDraft({ ...draft, ticketPriceNgn: e.target.value })} />
              </label>
              <label className={label}>Status
                <select className={input} value={draft.status} onChange={e => setDraft({ ...draft, status: e.target.value as EventDraft["status"] })}>
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                  <option value="cancelled">Cancelled</option>
                  <option value="completed">Completed</option>
                </select>
              </label>
              <label className={`${label} sm:col-span-3`}>Description
                <textarea className={`${input} min-h-20 py-2`} value={draft.description} onChange={e => setDraft({ ...draft, description: e.target.value })} placeholder="Programme, dress code, committee contacts" />
              </label>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              <button type="submit" disabled={saveEvent.isPending} className={primary}>
                {saveEvent.isPending ? "Saving..." : draft.eventId ? "Save reunion changes" : "Create reunion"}
              </button>
              {draft.eventId ? (
                <button type="button" className={ghost} onClick={() => setDraft(emptyDraft)}>Cancel editing</button>
              ) : null}
            </div>
          </form>

          {!data.events.length ? (
            <p className="mt-4 rounded-lg bg-[#fdf3d7] p-4 text-sm text-[#7a5a10]">
              No reunions yet. Create one for a graduation cohort above. Alumni appear from the register,
              and only those who gave consent can be invited.
            </p>
          ) : (
            <div className="mt-4 grid gap-3">
              {data.events.map((event: any) => (
                <article key={event.eventId} className="rounded-xl border border-[#e3eae4] p-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h3 className="font-bold text-[#17382e]">{event.title}</h3>
                      <p className="text-xs text-[#62726a]">
                        {event.cohortYear ? `Class of ${event.cohortYear}` : "All alumni"}
                        {event.milestone ? ` · ${event.milestone}` : ""}
                        {` · ${event.date}${event.time ? ` at ${event.time}` : ""}`}
                        {event.venue ? ` · ${event.venue}` : ""}
                        {event.city ? `, ${event.city}` : ""}
                      </p>
                      <p className="mt-1 text-xs text-[#62726a]">
                        {event.capacity ? `Capacity ${event.capacity} seats` : "Unlimited seats"}
                        {` · ${event.ticketPriceNgn ? `${naira(event.ticketPriceNgn)} per seat, record only` : "Free entry"}`}
                        {event.rsvpDeadline ? ` · RSVP by ${event.rsvpDeadline}` : ""}
                        {` · ${event.cohortAlumni} in cohort, ${event.inviteReady} invite ready with consent`}
                      </p>
                      <p className="text-xs font-semibold text-[#43534c]">
                        Attending {event.counts.attending} · Maybe {event.counts.maybe} · Declined {event.counts.declined}
                        {" "}· Waitlist {event.counts.waitlist} · Checked in {event.counts.checkedIn} · Invited {event.counts.invited}
                      </p>
                    </div>
                    <span className="rounded-full bg-[#eef1ef] px-2.5 py-1 text-xs font-semibold capitalize text-[#43534c]">{event.status}</span>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button type="button" className={ghost} onClick={() => setOpenEventId(openEventId === event.eventId ? null : event.eventId)}>
                      {openEventId === event.eventId ? "Close guest list" : "Open guest list"}
                    </button>
                    <button type="button" className={ghost} onClick={() => editEvent(event)}>Edit</button>
                    {event.status === "draft" ? <button type="button" className={ghost} onClick={() => setStatus(event, "published")}>Publish</button> : null}
                    {event.status === "published" ? <button type="button" className={ghost} onClick={() => setStatus(event, "completed")}>Mark completed</button> : null}
                    {event.status !== "cancelled" && event.status !== "completed" ? <button type="button" className={ghost} onClick={() => setStatus(event, "cancelled")}>Cancel reunion</button> : null}
                    <button type="button" className={ghost} onClick={() => downloadCsv(`reunion-invites-${event.date}.csv`, reunionInviteCsv(event, event.inviteRows))}>
                      Consented invite CSV
                    </button>
                    <button type="button" className={ghost} onClick={() => downloadCsv(`reunion-guests-${event.date}.csv`, reunionGuestCsv(event, event.inviteRows.filter((row: any) => row.rsvp).map((row: any) => ({ name: row.name, admissionNo: row.admissionNo, graduationYear: row.graduationYear, status: row.rsvp.status, guests: row.rsvp.guests ?? 0, email: row.email, phone: row.phone, note: row.rsvp.note }))))}>
                      Guest list CSV
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}

          {openEvent ? (
            <div className="mt-5 rounded-xl bg-[#f4f7f4] p-4">
              <h3 className="font-bold text-[#17382e]">Guest list: {openEvent.title}</h3>
              <p className="mt-1 text-xs text-[#62726a]">
                Invite links open manually with the message ready, only for alumni who gave consent.
                Record each reply as an RSVP. Full venues move new attending replies to the waitlist.
              </p>
              <form
                className="mt-3 grid gap-3 sm:grid-cols-4"
                onSubmit={e => {
                  e.preventDefault();
                  if (!rsvpStudent) { toast.error("Choose an alumnus first."); return; }
                  saveRsvp.mutate({ schoolId, eventId: openEvent.eventId, studentId: Number(rsvpStudent), status: rsvpStatus as any, guests: Number(rsvpGuests || 0) });
                }}
              >
                <label className={`${label} sm:col-span-2`}>Alumnus
                  <select className={input} value={rsvpStudent} onChange={e => setRsvpStudent(e.target.value)}>
                    <option value="">Choose alumnus in cohort</option>
                    {openEvent.inviteRows.filter((row: any) => row.cohortMatch).map((row: any) => (
                      <option key={row.studentId} value={row.studentId}>
                        {row.name} ({row.admissionNo}){row.rsvp ? `, now ${row.rsvp.status}` : ""}
                      </option>
                    ))}
                  </select>
                </label>
                <label className={label}>RSVP
                  <select className={input} value={rsvpStatus} onChange={e => setRsvpStatus(e.target.value)}>
                    <option value="invited">Invited</option>
                    <option value="attending">Attending</option>
                    <option value="maybe">Maybe</option>
                    <option value="declined">Declined</option>
                    <option value="waitlist">Waitlist</option>
                    <option value="checked_in">Checked in</option>
                  </select>
                </label>
                <label className={label}>Extra guests
                  <input className={input} type="number" min="0" max="5" value={rsvpGuests} onChange={e => setRsvpGuests(e.target.value)} />
                </label>
                <button type="submit" disabled={saveRsvp.isPending} className={`${primary} sm:col-span-4`}>
                  {saveRsvp.isPending ? "Saving RSVP..." : "Record RSVP"}
                </button>
              </form>

              <div className="mt-4 grid gap-2">
                {openEvent.inviteRows.filter((row: any) => row.cohortMatch).map((row: any) => {
                  const message = reunionInviteMessage({ event: openEvent as any, alumnusName: row.name });
                  return (
                    <div key={row.studentId} className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-white p-3">
                      <div>
                        <p className="text-sm font-semibold text-[#17382e]">{row.name}</p>
                        <p className="text-xs text-[#62726a]">
                          {row.admissionNo}{row.graduationYear ? ` · Class of ${row.graduationYear}` : ""}
                          {row.rsvp ? ` · RSVP ${row.rsvp.status}${row.rsvp.guests ? ` plus ${row.rsvp.guests} guests` : ""}` : " · No RSVP yet"}
                          {row.inviteReady ? "" : " · No consent, do not invite"}
                        </p>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {row.inviteReady && row.whatsapp ? (
                          <a className="inline-flex min-h-10 items-center rounded-lg border border-[#0f5c4f] px-3 text-sm font-semibold text-[#0f5c4f]" href={`https://wa.me/${row.whatsapp}?text=${encodeURIComponent(message)}`} target="_blank" rel="noreferrer">
                            WhatsApp invite manually
                          </a>
                        ) : null}
                        {row.inviteReady && row.email ? (
                          <a className="inline-flex min-h-10 items-center rounded-lg border border-[#0f5c4f] px-3 text-sm font-semibold text-[#0f5c4f]" href={`mailto:${row.email}?subject=${encodeURIComponent(openEvent.title)}&body=${encodeURIComponent(message)}`}>
                            Email invite manually
                          </a>
                        ) : null}
                        {row.rsvp?.status === "attending" ? (
                          <button type="button" className={ghost} onClick={() => saveRsvp.mutate({ schoolId, eventId: openEvent.eventId, studentId: row.studentId, status: "checked_in", guests: row.rsvp.guests ?? 0 })}>
                            Check in
                          </button>
                        ) : null}
                      </div>
                    </div>
                  );
                })}
                {!openEvent.inviteRows.some((row: any) => row.cohortMatch) ? (
                  <p className="text-sm text-[#62726a]">No alumni in this cohort yet. Graduates appear after graduation approval.</p>
                ) : null}
              </div>
            </div>
          ) : null}
        </>
      ) : null}
    </section>
  );
}
