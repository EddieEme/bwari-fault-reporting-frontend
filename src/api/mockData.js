// Mock persistence layer standing in for the Django REST Framework + PostgreSQL
// backend described in the project methodology (Chapter 3). Every function in
// faultsApi.js is written to mirror the real endpoints (/api/v1/faults/, etc.)
// so this file is the only thing that needs to change when Axios is pointed
// at a live API — see api/client.js.

export const CATEGORIES = [
  "Roofing",
  "Furniture",
  "WASH",
  "Electrical",
  "Structural",
  "Security",
];

export const SEVERITIES = ["Low", "Medium", "Critical"];

export const STATUSES = [
  "REPORTED",
  "UNDER_REVIEW",
  "INSPECTED",
  "WORK_IN_PROGRESS",
  "RESOLVED",
  "REJECTED",
];

export const DISTRICTS = [
  "Bwari Central",
  "Kubwa",
  "Dutse Alhaji",
  "Ushafa",
  "Kawu",
  "Igu",
  "Mpape",
  "Piko",
];

export const ROLES = {
  SCHOOL_ADMIN: "SCHOOL_ADMIN",
  LEA_OFFICER: "LEA_OFFICER",
  SYSTEM_ADMIN: "SYSTEM_ADMIN",
};

// schools table -------------------------------------------------------------
export let schools = [
  { id: 1, name: "LEA Primary School, Kubwa Phase 4", code: "BWR-SCH-014", district: "Kubwa", type: "Primary", enrollment: 612 },
  { id: 2, name: "Dutse Alhaji Junior Secondary School", code: "BWR-SCH-027", district: "Dutse Alhaji", type: "Junior Secondary", enrollment: 845 },
  { id: 3, name: "Ushafa Community Primary School", code: "BWR-SCH-041", district: "Ushafa", type: "Primary", enrollment: 388 },
  { id: 4, name: "Kawu Model Primary School", code: "BWR-SCH-052", district: "Kawu", type: "Primary", enrollment: 214 },
  { id: 5, name: "Mpape Central Primary School", code: "BWR-SCH-009", district: "Mpape", type: "Primary", enrollment: 701 },
  { id: 6, name: "Igu Community Junior Secondary School", code: "BWR-SCH-063", district: "Igu", type: "Junior Secondary", enrollment: 176 },
  { id: 7, name: "Bwari Central Primary School", code: "BWR-SCH-001", district: "Bwari Central", type: "Primary", enrollment: 933 },
];

// auth_user table -------------------------------------------------------------
export let users = [
  { id: 101, name: "Hajiya Amina Suleiman", role: ROLES.SCHOOL_ADMIN, schoolId: 1, title: "Headteacher", email: "a.suleiman@bwarilea.edu.ng" },
  { id: 102, name: "Peter Onyema", role: ROLES.SCHOOL_ADMIN, schoolId: 2, title: "Vice-Principal", email: "p.onyema@bwarilea.edu.ng" },
  { id: 103, name: "Grace Adaji", role: ROLES.SCHOOL_ADMIN, schoolId: 3, title: "Headteacher", email: "g.adaji@bwarilea.edu.ng" },
  { id: 201, name: "Engr. Musa Danladi", role: ROLES.LEA_OFFICER, title: "Works & Physical Planning Officer", email: "m.danladi@bwarilea.gov.ng" },
  { id: 202, name: "Blessing Okafor", role: ROLES.LEA_OFFICER, title: "Maintenance Triage Officer", email: "b.okafor@bwarilea.gov.ng" },
  { id: 301, name: "Ibrahim Yakubu", role: ROLES.SYSTEM_ADMIN, title: "ICT System Administrator", email: "i.yakubu@bwarilea.gov.ng" },
];

const daysAgo = (n) => {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString();
};

// fault_reports table -------------------------------------------------------------
export let faultReports = [
  {
    id: 1,
    ticketId: "BWR-2026-0041",
    schoolId: 1,
    reportedBy: 101,
    category: "Roofing",
    severity: "Critical",
    location: "Primary 3A, Block B",
    description: "Zinc roofing sheets peeled off the classroom block during last night's windstorm, exposing pupils to direct rain. Ceiling boards partially collapsed.",
    photoUrl: null,
    status: "WORK_IN_PROGRESS",
    createdAt: daysAgo(9),
    updatedAt: daysAgo(1),
  },
  {
    id: 2,
    ticketId: "BWR-2026-0039",
    schoolId: 2,
    reportedBy: 102,
    category: "WASH",
    severity: "Critical",
    location: "Student Toilet Block, East Wing",
    description: "Pit latrine has caved in and is overflowing, creating a biohazard within 5 metres of the JS2 classrooms.",
    photoUrl: null,
    status: "INSPECTED",
    createdAt: daysAgo(7),
    updatedAt: daysAgo(2),
  },
  {
    id: 3,
    ticketId: "BWR-2026-0044",
    schoolId: 3,
    reportedBy: 103,
    category: "Furniture",
    severity: "Medium",
    location: "Primary 5, Block A",
    description: "Twelve dual-desks have splintered and are unsafe for pupils to sit on; three pupils have already sustained splinter injuries.",
    photoUrl: null,
    status: "REPORTED",
    createdAt: daysAgo(3),
    updatedAt: daysAgo(3),
  },
  {
    id: 4,
    ticketId: "BWR-2026-0031",
    schoolId: 4,
    reportedBy: 101,
    category: "Electrical",
    severity: "Medium",
    location: "Administrative Block",
    description: "Exposed wiring near the staff room junction box after recent rains; sparking observed once.",
    photoUrl: null,
    status: "RESOLVED",
    createdAt: daysAgo(21),
    updatedAt: daysAgo(11),
  },
  {
    id: 5,
    ticketId: "BWR-2026-0046",
    schoolId: 5,
    reportedBy: 101,
    category: "Structural",
    severity: "Critical",
    location: "Block C, Load-Bearing Wall",
    description: "Long diagonal crack has widened across the load-bearing wall of Block C since the last rainy season; visible daylight through the gap.",
    photoUrl: null,
    status: "UNDER_REVIEW",
    createdAt: daysAgo(1),
    updatedAt: daysAgo(1),
  },
  {
    id: 6,
    ticketId: "BWR-2026-0022",
    schoolId: 6,
    reportedBy: 102,
    category: "Security",
    severity: "Low",
    location: "Perimeter Fence, North Side",
    description: "Section of the perimeter fence has fallen, allowing livestock to wander onto the football field.",
    photoUrl: null,
    status: "RESOLVED",
    createdAt: daysAgo(30),
    updatedAt: daysAgo(20),
  },
  {
    id: 7,
    ticketId: "BWR-2026-0048",
    schoolId: 7,
    reportedBy: 103,
    category: "WASH",
    severity: "Medium",
    location: "Borehole & Water Point",
    description: "Submersible pump has burnt out; school has had no running water for six days.",
    photoUrl: null,
    status: "REPORTED",
    createdAt: daysAgo(1),
    updatedAt: daysAgo(1),
  },
  {
    id: 8,
    ticketId: "BWR-2026-0018",
    schoolId: 1,
    reportedBy: 101,
    category: "Furniture",
    severity: "Low",
    location: "Library",
    description: "Two reading tables have loose joints and wobble.",
    photoUrl: null,
    status: "REJECTED",
    createdAt: daysAgo(40),
    updatedAt: daysAgo(38),
  },
];

// maintenance_logs table -------------------------------------------------------------
export let maintenanceLogs = [
  { id: 1, faultReportId: 1, updatedBy: 201, status: "UNDER_REVIEW", note: "Report acknowledged; scheduling site inspection with roofing contractor.", createdAt: daysAgo(8) },
  { id: 2, faultReportId: 1, updatedBy: 201, status: "INSPECTED", note: "Confirmed structural exposure. Escalated as Critical for immediate zinc sheet replacement.", createdAt: daysAgo(6) },
  { id: 3, faultReportId: 1, updatedBy: 201, status: "WORK_IN_PROGRESS", note: "Contractor mobilised; roofing materials delivered to site.", createdAt: daysAgo(1) },
  { id: 4, faultReportId: 2, updatedBy: 202, status: "UNDER_REVIEW", note: "Reviewed photo evidence; confirmed biohazard risk.", createdAt: daysAgo(6) },
  { id: 5, faultReportId: 2, updatedBy: 202, status: "INSPECTED", note: "Site visit completed. WASH rehabilitation fund request submitted.", createdAt: daysAgo(2) },
  { id: 6, faultReportId: 4, updatedBy: 201, status: "WORK_IN_PROGRESS", note: "Electrician rewired junction box.", createdAt: daysAgo(15) },
  { id: 7, faultReportId: 4, updatedBy: 201, status: "RESOLVED", note: "Rewiring completed and tested safe. Repair photo on file.", createdAt: daysAgo(11) },
  { id: 8, faultReportId: 5, updatedBy: 201, status: "UNDER_REVIEW", note: "Flagged for urgent structural engineer assessment.", createdAt: daysAgo(1) },
  { id: 9, faultReportId: 6, updatedBy: 202, status: "RESOLVED", note: "Fence section welded and reinforced.", createdAt: daysAgo(20) },
  { id: 10, faultReportId: 8, updatedBy: 202, status: "REJECTED", note: "Duplicate of routine furniture maintenance already scheduled termly; not an emergency defect.", createdAt: daysAgo(38) },
];

let nextTicketNumber = 49;
let nextFaultId = faultReports.length + 1;
let nextLogId = maintenanceLogs.length + 1;

export const generateTicketId = () => {
  const id = `BWR-2026-${String(nextTicketNumber).padStart(4, "0")}`;
  nextTicketNumber += 1;
  return id;
};

export const nextIds = () => ({
  faultId: nextFaultId++,
  logId: () => nextLogId++,
});
