import { trpc } from "@/lib/trpc";
import { applicationsCsv } from "../../../shared/admissionsPortalCore";
import { Download, Loader2 } from "@/components/icons";
import { toast } from "sonner";

export function AdmissionsPipeline({
  schoolId,
  applications,
  classes,
}: {
  schoolId: number;
  applications: any[];
  classes: Array<{ id: number; name: string }>;
}) {
  const pipeline = trpc.nsos.admissions.pipeline.useQuery({ schoolId });
  const data = pipeline.data;

  const downloadCsv = () => {
    const csv = applicationsCsv(
      applications,
      new Map(classes.map(item => [item.id, item.name]))
    );
    const href = URL.createObjectURL(
      new Blob([csv], { type: "text/csv" })
    );
    const anchor = document.createElement("a");
    anchor.href = href;
    anchor.download = "admissions-applications.csv";
    anchor.click();
    URL.revokeObjectURL(href);
    toast.success("Admissions CSV prepared.");
  };

  return (
    <section className="overflow-hidden rounded-lg border border-[#dde7e4] bg-white">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e2efeb] px-5 py-4">
        <div>
          <p className="text-sm font-semibold text-[#0e4633]">
            Admissions pipeline
          </p>
          <p className="mt-0.5 text-xs text-[#5b739a]">
            Parents apply on the public link, track with reference and phone,
            and accepted pupils enrol into a created pupil record.
          </p>
        </div>
        <button
          type="button"
          onClick={downloadCsv}
          disabled={!applications.length}
          className="inline-flex items-center gap-2 rounded-md border border-[#dde7e4] px-3.5 py-2 text-xs font-bold text-[#166d50] disabled:opacity-50"
        >
          <Download className="h-3.5 w-3.5" /> Applications CSV
        </button>
      </div>
      {pipeline.isLoading ? (
        <p className="flex items-center gap-2 px-5 py-6 text-xs text-[#5b739a]">
          <Loader2 className="h-4 w-4 animate-spin" /> Loading pipeline
        </p>
      ) : data ? (
        <div className="grid gap-5 p-5">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
            {[
              ["Total", data.total],
              ["Awaiting decision", data.awaitingDecision],
              ["Under review", data.counts.under_review],
              ["Accepted, enrol next", data.acceptedAwaitingEnrolment],
              ["Enrolled", data.counts.enrolled],
              ["Acceptance rate", `${data.conversionPercent}%`],
            ].map(([label, value]) => (
              <div
                key={String(label)}
                className="rounded-lg bg-[#f0f9f6] px-4 py-3"
              >
                <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#5b739a]">
                  {label}
                </p>
                <p className="mt-1 text-2xl font-semibold tracking-tight text-[#0d402f]">
                  {value}
                </p>
              </div>
            ))}
          </div>
          <div className="grid gap-4 lg:grid-cols-2">
            <div>
              <p className="text-xs font-bold text-[#133161]">
                Class demand
              </p>
              {data.classDemand.length ? (
                <ul className="mt-2 grid gap-1.5">
                  {data.classDemand.slice(0, 6).map(item => (
                    <li
                      key={String(item.classId)}
                      className="flex items-center justify-between rounded-md bg-[#f9fdfc] px-3 py-2 text-xs text-[#435571]"
                    >
                      <span>{item.className}</span>
                      <strong className="text-[#0d402f]">
                        {item.applications}
                      </strong>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 text-xs text-[#5b739a]">
                  No applications yet. Share the public admissions link.
                </p>
              )}
            </div>
            <div>
              <p className="text-xs font-bold text-[#133161]">
                Waiting 7 days or more
              </p>
              {data.stale.length ? (
                <ul className="mt-2 grid gap-1.5">
                  {data.stale.slice(0, 6).map(item => (
                    <li
                      key={item.id}
                      className="flex items-center justify-between gap-3 rounded-md bg-[#fff8ec] px-3 py-2 text-xs text-[#6b5636]"
                    >
                      <span className="min-w-0 truncate">
                        {item.applicant} · {item.applicationNo}
                      </span>
                      <strong>{item.daysWaiting} days</strong>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 text-xs text-[#5b739a]">
                  Nothing is stale. Every waiting application is under 7 days
                  old.
                </p>
              )}
            </div>
          </div>
        </div>
      ) : (
        <p className="px-5 py-6 text-xs text-[#a13e38]">
          Pipeline could not load. Refresh the admissions page.
        </p>
      )}
    </section>
  );
}
