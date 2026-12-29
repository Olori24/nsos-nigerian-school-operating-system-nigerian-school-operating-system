// Cumulative average rules for one pupil in one academic session.
// Callers must scope terms, assessments and scores to one school and class.

const round2 = (value: number) => Number(value.toFixed(2));

export type CumulativeTermInput = {
  termId: number;
  termName: string;
  startsOn: string;
  average: number | null;
  publicationStatus: string;
  isCurrent: boolean;
  subjects?: { subjectId: number; subject?: string; total: number | null }[];
};

export type CumulativeTermBreakdown = {
  termId: number;
  termName: string;
  startsOn: string;
  average: number | null;
  publicationStatus: string;
  isCurrent: boolean;
  counted: boolean;
  reason: "counted" | "not_published" | "no_scores" | "future_term";
};

export type CumulativeSubject = {
  subjectId: number;
  subject: string;
  average: number;
  termsCounted: number;
  latest: number | null;
};

export type CumulativeSummary = {
  average: number | null;
  termsCounted: number;
  termsAvailable: number;
  breakdown: CumulativeTermBreakdown[];
  subjects: CumulativeSubject[];
  previousTermAverage: number | null;
  trendPoints: number | null;
  provisional: boolean;
  note: string;
};

function validAverage(value: number | null | undefined): value is number {
  return value !== null && value !== undefined && Number.isFinite(value);
}

/**
 * Count the selected term plus earlier published terms in the same session.
 * Earlier unpublished terms are excluded so a draft cannot quietly enter an
 * official cumulative average. Missing averages are never counted as zero.
 */
export function cumulativeSummary(terms: CumulativeTermInput[]): CumulativeSummary {
  const sorted = [...terms].sort(
    (a, b) => String(a.startsOn).localeCompare(String(b.startsOn)) || a.termId - b.termId,
  );
  const currentIndex = sorted.findIndex(term => term.isCurrent);
  const breakdown: CumulativeTermBreakdown[] = sorted.map((term, index) => {
    let reason: CumulativeTermBreakdown["reason"] = "counted";
    if (currentIndex >= 0 && index > currentIndex) reason = "future_term";
    else if (!validAverage(term.average)) reason = "no_scores";
    else if (!term.isCurrent && term.publicationStatus !== "published") reason = "not_published";
    return {
      termId: term.termId,
      termName: term.termName,
      startsOn: term.startsOn,
      average: validAverage(term.average) ? round2(term.average) : null,
      publicationStatus: term.publicationStatus,
      isCurrent: term.isCurrent,
      counted: reason === "counted",
      reason,
    };
  });

  const countedTerms = sorted.filter((_, index) => breakdown[index].counted);
  const countedAverages = countedTerms
    .map(term => term.average)
    .filter((value): value is number => validAverage(value));
  const average = countedAverages.length
    ? round2(countedAverages.reduce((sum, value) => sum + value, 0) / countedAverages.length)
    : null;

  const subjectMap = new Map<number, { subject: string; values: number[]; latest: number | null }>();
  for (const term of countedTerms) {
    for (const subject of term.subjects ?? []) {
      if (!validAverage(subject.total)) continue;
      const row = subjectMap.get(subject.subjectId) ?? {
        subject: subject.subject ?? `Subject #${subject.subjectId}`,
        values: [],
        latest: null,
      };
      row.subject = subject.subject ?? row.subject;
      row.values.push(subject.total);
      row.latest = round2(subject.total);
      subjectMap.set(subject.subjectId, row);
    }
  }
  const subjects = Array.from(subjectMap.entries())
    .map(([subjectId, row]) => ({
      subjectId,
      subject: row.subject,
      average: round2(row.values.reduce((sum, value) => sum + value, 0) / row.values.length),
      termsCounted: row.values.length,
      latest: row.latest,
    }))
    .sort((a, b) => a.subject.localeCompare(b.subject));

  const current = sorted[currentIndex];
  const previousCounted = countedTerms.filter(term => !term.isCurrent).at(-1);
  const previousTermAverage = previousCounted && validAverage(previousCounted.average)
    ? round2(previousCounted.average)
    : null;
  const trendPoints = current && validAverage(current.average) && previousTermAverage !== null
    ? round2(current.average - previousTermAverage)
    : null;
  const provisional = Boolean(current && current.publicationStatus !== "published");
  const excludedUnpublished = breakdown.some(term => term.reason === "not_published");

  return {
    average,
    termsCounted: countedAverages.length,
    termsAvailable: currentIndex >= 0 ? currentIndex + 1 : sorted.length,
    breakdown,
    subjects,
    previousTermAverage,
    trendPoints,
    provisional,
    note: average === null
      ? "No cumulative average yet because no counted term has recorded scores."
      : provisional
        ? `Provisional cumulative average from ${countedAverages.length} counted term${countedAverages.length === 1 ? "" : "s"}. It becomes official when this term is published.`
        : excludedUnpublished
          ? `Cumulative average from ${countedAverages.length} counted term${countedAverages.length === 1 ? "" : "s"}. Earlier unpublished terms are excluded.`
          : `Cumulative average from ${countedAverages.length} term${countedAverages.length === 1 ? "" : "s"} in this session.`,
  };
}

/** Competition ranking over cumulative averages, with ties sharing a position. */
export function cumulativePositions(rows: { studentId: number; average: number | null }[]) {
  const sorted = rows
    .filter((row): row is { studentId: number; average: number } => validAverage(row.average))
    .sort((a, b) => b.average - a.average || a.studentId - b.studentId);
  const positions = new Map<number, number>();
  sorted.forEach((row, index) => {
    const previous = sorted[index - 1];
    positions.set(row.studentId, previous && previous.average === row.average ? positions.get(previous.studentId)! : index + 1);
  });
  return positions;
}
