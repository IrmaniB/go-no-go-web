// =====================================================
// (the TypeScript version of the workbook's dropdowns + columns)
// =====================================================

// ---------- Dropdown values (union types) ----------

export type TestStatus = "Pass" | "Fail" | "Blocked" | "Not Run" | "Skipped";
export type Priority = "P1" | "P2" | "P3";
export type TestType =
  | "Smoke"
  | "Regression"
  | "New Feature"
  | "Accessibility"
  | "Exploratory";
export type Module =
  | "Catalog"
  | "Cart"
  | "Discounts"
  | "Checkout"
  | "Order Confirmation"
  | "Mobile Layout"
  | "Switchboard";
export type Severity = "Critical" | "High" | "Medium" | "Low";
export type DefectStatus =
  | "Open"
  | "In Progress"
  | "Fixed"
  | "Verified"
  | "Closed"
  | "Deferred"
  | "Won't Fix";
export type ReqPriority = "Must" | "Should" | "Could";
export type Score = 1 | 2 | 3 | 4 | 5;
export type RiskStatus = "Open" | "Mitigated" | "Closed";
export type Decision = "Approved" | "Rejected" | "Pending";

// ---------- One row from each log tab ----------

export type TestCase = {
  id: string;
  module: Module;
  title: string;
  type: TestType;
  priority: Priority;
  automated: boolean;
  reqId: string | null;
  status: TestStatus;
  runDate: string | null; // 'YYYY-MM-DD'
  tester: string;
  defectId: string | null;
  notes?: string;
};

export type Defect = {
  id: string;
  title: string;
  module: Module;
  severity: Severity;
  priority: Priority;
  status: DefectStatus;
  foundBy: string;
  opened: string; // 'YYYY-MM-DD'
  closed: string | null;
  assignedTo: string;
  notes?: string;
};

export type Requirement = {
  id: string;
  text: string;
  priority: ReqPriority;
};

export type Risk = {
  id: string;
  risk: string;
  likelihood: Score;
  impact: Score;
  mitigation: string;
  owner: string;
  status: RiskStatus;
};

export type SignOff = {
  role: string;
  name: string;
  decision: Decision;
  date: string | null;
  comments?: string;
};

export type TrendPoint = {
  date: string;
  planned: number;
  executed: number;
  passed: number;
  activeDefects: number;
};

export type ReleaseInfo = {
  name: string;
  version: string;
  targetDate: string;
  reportDate: string;
  qaLead: string;
  cycle: string;
};

// ---------- The whole release in one object ----------

export type ReleaseData = {
  release: ReleaseInfo;
  tests: TestCase[];
  defects: Defect[];
  requirements: Requirement[];
  risks: Risk[];
  signOffs: SignOff[];
  trend: TrendPoint[];
};
