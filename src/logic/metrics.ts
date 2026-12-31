// =====================================================
// metrics.ts: the workbook's Metrics tab, as TypeScript
// Every number the verdict needs, calculated in one place.
// =====================================================

import type {
  Defect,
  DefectStatus,
  ReleaseData,
  Risk,
  Severity,
} from "../types";

// ---------- Small helpers ----------

// Open, In Progress and Fixed = still a risk (Fixed isn't Verified!)
const ACTIVE_STATUSES: DefectStatus[] = ["Open", "In Progress", "Fixed"];

export function isActive(defect: Defect): boolean {
  return ACTIVE_STATUSES.includes(defect.status);
}

const MS_PER_DAY = 1000 * 60 * 60 * 24;

// Excel: =end - start (dates are secretly numbers there too!)
export function daysBetween(start: string, end: string): number {
  return Math.round((Date.parse(end) - Date.parse(start)) / MS_PER_DAY);
}

// Excel: =IF(I6="", ReportDate-H6, I6-H6)
export function defectAge(defect: Defect, reportDate: string): number {
  return daysBetween(defect.opened, defect.closed ?? reportDate);
}

// Excel: =IF(bottom=0, 0, top/bottom)
export function safeDivide(top: number, bottom: number): number {
  return bottom === 0 ? 0 : top / bottom;
}

// Excel: Score = Likelihood x Impact -> High / Medium / Low
export function riskRating(risk: Risk): "High" | "Medium" | "Low" {
  const score = risk.likelihood * risk.impact;
  if (score >= 15) return "High";
  if (score >= 8) return "Medium";
  return "Low";
}

// ---------- The blueprint for the results ----------

export type Metrics = {
  totalTests: number;
  skipped: number;
  inScope: number;
  passed: number;
  failed: number;
  blocked: number;
  notRun: number;
  executed: number;
  executionRate: number;
  passRate: number;
  p1InScope: number;
  p1Passed: number;
  p1PassRate: number;
  smokeInScope: number;
  smokePassed: number;
  smokePassRate: number;
  totalDefects: number;
  activeDefects: number;
  activeCritical: number;
  activeHigh: number;
  activeMedium: number;
  activeLow: number;
  avgActiveDefectAge: number;
  requirements: number;
  requirementsCovered: number;
  coverageRate: number;
  openHighRisks: number;
  openRisks: number;
  signOffsApproved: number;
  signOffsNeeded: number;
  daysToRelease: number;
};

// ---------- The main event ----------

export function calculateMetrics(data: ReleaseData): Metrics {
  const { release, tests, defects, requirements, risks, signOffs } = data;

  // ----- Tests -----

  const inScopeTests = tests.filter((t) => t.status !== "Skipped");
  const passed = tests.filter((t) => t.status === "Pass").length;
  const failed = tests.filter((t) => t.status === "Fail").length;
  const executed = passed + failed;

  const p1Tests = inScopeTests.filter((t) => t.priority === "P1");
  const p1Passed = p1Tests.filter((t) => t.status === "Pass").length;

  const smokeTests = inScopeTests.filter((t) => t.type === "Smoke");
  const smokePassed = smokeTests.filter((t) => t.status === "Pass").length;

  // ----- Defects -----

  const activeDefects = defects.filter(isActive);
  const countActive = (severity: Severity) =>
    activeDefects.filter((d) => d.severity === severity).length;

  const ages = activeDefects.map((d) => defectAge(d, release.reportDate));
  const totalAge = ages.reduce((sum, age) => sum + age, 0);

  // ----- Coverage -----

  const requirementsCovered = requirements.filter((req) =>
    inScopeTests.some((t) => t.reqId === req.id),
  ).length;

  return {
    totalTests: tests.length,
    skipped: tests.length - inScopeTests.length,
    inScope: inScopeTests.length,
    passed,
    failed,
    blocked: tests.filter((t) => t.status === "Blocked").length,
    notRun: tests.filter((t) => t.status === "Not Run").length,
    executed,
    executionRate: safeDivide(executed, inScopeTests.length),
    passRate: safeDivide(passed, executed),
    p1InScope: p1Tests.length,
    p1Passed,
    p1PassRate: safeDivide(p1Passed, p1Tests.length),
    smokeInScope: smokeTests.length,
    smokePassed,
    smokePassRate: safeDivide(smokePassed, smokeTests.length),
    totalDefects: defects.length,
    activeDefects: activeDefects.length,
    activeCritical: countActive("Critical"),
    activeHigh: countActive("High"),
    activeMedium: countActive("Medium"),
    activeLow: countActive("Low"),
    avgActiveDefectAge: safeDivide(totalAge, ages.length),
    requirements: requirements.length,
    requirementsCovered,
    coverageRate: safeDivide(requirementsCovered, requirements.length),
    openHighRisks: risks.filter(
      (r) => r.status === "Open" && riskRating(r) === "High",
    ).length,
    openRisks: risks.filter((r) => r.status === "Open").length,
    signOffsApproved: signOffs.filter((s) => s.decision === "Approved").length,
    signOffsNeeded: signOffs.length,
    daysToRelease: daysBetween(release.reportDate, release.targetDate),
  };
}
