export interface WorkExperienceLike {
  id?: string;
  companyName: string;
  position: string;
  startDate: string;
  endDate?: string;
  isCurrentRole: boolean;
  description: string;
}

export interface GroupedWorkExperience<T extends WorkExperienceLike> {
  companyKey: string;
  companyName: string;
  totalDurationLabel: string;
  roles: Array<{
    item: T;
    originalIndex: number;
    durationLabel: string;
  }>;
}

function toTimestamp(dateStr?: string): number {
  if (!dateStr) return 0;
  const parsed = Date.parse(dateStr);
  return Number.isNaN(parsed) ? 0 : parsed;
}

export function compareWorkExperiences(a: WorkExperienceLike, b: WorkExperienceLike): number {
  if (a.isCurrentRole !== b.isCurrentRole) {
    return a.isCurrentRole ? -1 : 1;
  }
  const endDiff = toTimestamp(b.endDate) - toTimestamp(a.endDate);
  if (endDiff !== 0) return endDiff;
  return toTimestamp(b.startDate) - toTimestamp(a.startDate);
}

export function sortWorkExperiences<T extends WorkExperienceLike>(items: T[]): T[] {
  return [...items].sort(compareWorkExperiences);
}

export function formatMonthsDuration(totalMonths: number): string {
  if (totalMonths <= 0) return 'Dưới 1 tháng';
  const years = Math.floor(totalMonths / 12);
  const months = totalMonths % 12;
  if (years > 0 && months > 0) return `${years} năm ${months} tháng`;
  if (years > 0) return `${years} năm`;
  return `${months} tháng`;
}

function diffMonths(startMs: number, endMs: number): number {
  if (!startMs || !endMs || endMs < startMs) return 0;
  const start = new Date(startMs);
  const end = new Date(endMs);
  const months =
    (end.getFullYear() - start.getFullYear()) * 12 +
    (end.getMonth() - start.getMonth()) +
    1;
  return Math.max(1, months);
}

export function groupWorkExperiencesByCompany<T extends WorkExperienceLike>(
  items: T[]
): GroupedWorkExperience<T>[] {
  const nowMs = Date.now();
  const indexed = items.map((item, originalIndex) => ({ item, originalIndex }));
  indexed.sort((a, b) => compareWorkExperiences(a.item, b.item));

  const groupMap = new Map<
    string,
    {
      companyName: string;
      roles: Array<{ item: T; originalIndex: number; durationLabel: string }>;
      minStartMs: number;
      maxEndMs: number;
    }
  >();

  for (const entry of indexed) {
    const rawName = (entry.item.companyName || '').trim();
    const key = rawName.toLowerCase();
    const startMs = toTimestamp(entry.item.startDate);
    const endMs = entry.item.isCurrentRole ? nowMs : toTimestamp(entry.item.endDate) || startMs;
    const roleDuration = formatMonthsDuration(diffMonths(startMs, endMs));

    const existing = groupMap.get(key);
    if (existing) {
      existing.roles.push({
        item: entry.item,
        originalIndex: entry.originalIndex,
        durationLabel: roleDuration,
      });
      if (startMs && (!existing.minStartMs || startMs < existing.minStartMs)) {
        existing.minStartMs = startMs;
      }
      if (endMs > existing.maxEndMs) {
        existing.maxEndMs = endMs;
      }
    } else {
      groupMap.set(key, {
        companyName: rawName || 'Chưa rõ công ty',
        roles: [
          {
            item: entry.item,
            originalIndex: entry.originalIndex,
            durationLabel: roleDuration,
          },
        ],
        minStartMs: startMs,
        maxEndMs: endMs,
      });
    }
  }

  return Array.from(groupMap.entries()).map(([companyKey, group]) => ({
    companyKey,
    companyName: group.companyName,
    totalDurationLabel: formatMonthsDuration(diffMonths(group.minStartMs, group.maxEndMs)),
    roles: group.roles,
  }));
}

export interface EducationLike {
  id?: string;
  school: string;
  degree: string;
  fieldOfStudy: string;
  startYear: number;
  endYear?: number;
}

export interface GroupedEducation<T extends EducationLike> {
  schoolKey: string;
  school: string;
  yearSpanLabel: string;
  programs: Array<{
    item: T;
    originalIndex: number;
  }>;
}

export function compareEducations(a: EducationLike, b: EducationLike): number {
  const aCurrent = !a.endYear;
  const bCurrent = !b.endYear;
  if (aCurrent !== bCurrent) return aCurrent ? -1 : 1;
  const endDiff = (b.endYear || 0) - (a.endYear || 0);
  if (endDiff !== 0) return endDiff;
  return (b.startYear || 0) - (a.startYear || 0);
}

export function sortEducations<T extends EducationLike>(items: T[]): T[] {
  return [...items].sort(compareEducations);
}

export function groupEducationsBySchool<T extends EducationLike>(
  items: T[]
): GroupedEducation<T>[] {
  const indexed = items.map((item, originalIndex) => ({ item, originalIndex }));
  indexed.sort((a, b) => compareEducations(a.item, b.item));

  const groupMap = new Map<
    string,
    {
      school: string;
      programs: Array<{ item: T; originalIndex: number }>;
      minStartYear: number;
      maxEndYear: number;
      hasCurrent: boolean;
    }
  >();

  for (const entry of indexed) {
    const rawSchool = (entry.item.school || '').trim();
    const key = rawSchool.toLowerCase();
    const startYear = entry.item.startYear || 0;
    const endYear = entry.item.endYear || 0;
    const isCurrent = !entry.item.endYear;

    const existing = groupMap.get(key);
    if (existing) {
      existing.programs.push(entry);
      if (startYear && (!existing.minStartYear || startYear < existing.minStartYear)) {
        existing.minStartYear = startYear;
      }
      if (endYear > existing.maxEndYear) existing.maxEndYear = endYear;
      if (isCurrent) existing.hasCurrent = true;
    } else {
      groupMap.set(key, {
        school: rawSchool || 'Chưa rõ trường',
        programs: [entry],
        minStartYear: startYear,
        maxEndYear: endYear,
        hasCurrent: isCurrent,
      });
    }
  }

  return Array.from(groupMap.entries()).map(([schoolKey, group]) => ({
    schoolKey,
    school: group.school,
    yearSpanLabel: group.minStartYear
      ? `${group.minStartYear} - ${group.hasCurrent ? 'Hiện tại' : group.maxEndYear || 'Hiện tại'}`
      : '',
    programs: group.programs,
  }));
}
