import { apiClient, USE_MOCK, wait } from "./client";
import {
  schools,
  users,
  faultReports,
  maintenanceLogs,
  generateTicketId,
  nextIds,
  ROLES,
} from "./mockData";

// -----------------------------------------------------------------------------
// Auth
// POST /api/v1/auth/token/  (SimpleJWT)
// -----------------------------------------------------------------------------
export async function login({ email, password }) {
  if (USE_MOCK) {
    await wait(400);
    const user = users.find((u) => u.email.toLowerCase() === email.toLowerCase());
    if (!user || password.length < 4) {
      const err = new Error("Invalid email or password.");
      throw err;
    }
    const school = user.schoolId ? schools.find((s) => s.id === user.schoolId) : null;
    return { user: { ...user, school }, accessToken: `mock-jwt-${user.id}` };
  }
  const { data } = await apiClient.post("/auth/token/", { email, password });
  return data;
}

// -----------------------------------------------------------------------------
// Pagination helper for DRF responses
// Follows `next` links safely using apiClient's HTTPS baseURL.
// -----------------------------------------------------------------------------
async function fetchAllPages(endpoint, initialParams = {}) {
  const MAX_PAGES = 50;
  let params = { ...initialParams };
  const collected = [];

  for (let i = 0; i < MAX_PAGES; i += 1) {
    const { data } = await apiClient.get(endpoint, { params });
    if (Array.isArray(data)) {
      return data;
    }
    const results = data?.results || [];
    collected.push(...results);

    if (!data?.next) {
      break;
    }
    try {
      const nextUrl = new URL(data.next, "https://placeholder.local");
      params = Object.fromEntries(nextUrl.searchParams.entries());
    } catch {
      break;
    }
  }

  return collected;
}

// -----------------------------------------------------------------------------
// Schools
// GET/POST /api/v1/schools/
// -----------------------------------------------------------------------------
export async function listSchools() {
  if (USE_MOCK) {
    await wait(200);
    return schools.map((s) => ({
      ...s,
      openFaultCount: faultReports.filter(
        (f) => f.schoolId === s.id && !["RESOLVED", "REJECTED"].includes(f.status)
      ).length,
    }));
  }
  return fetchAllPages("/schools/");
}

export async function createSchool(payload) {
  if (USE_MOCK) {
    await wait(300);
    const newSchool = { id: schools.length + 1, enrollment: 0, ...payload };
    schools.push(newSchool);
    return newSchool;
  }
  const { data } = await apiClient.post("/schools/", payload);
  return data;
}

export async function updateSchool(id, payload) {
  if (USE_MOCK) {
    await wait(300);
    const school = schools.find((s) => s.id === Number(id));
    if (!school) throw new Error("School not found.");
    Object.assign(school, payload);
    return {
      ...school,
      openFaultCount: faultReports.filter(
        (f) => f.schoolId === school.id && !["RESOLVED", "REJECTED"].includes(f.status)
      ).length,
    };
  }
  const { data } = await apiClient.patch(`/schools/${id}/`, payload);
  return data;
}

export async function deleteSchool(id) {
  if (USE_MOCK) {
    await wait(300);
    const idx = schools.findIndex((s) => s.id === Number(id));
    if (idx === -1) throw new Error("School not found.");
    schools.splice(idx, 1);
    return { deleted: true };
  }
  await apiClient.delete(`/schools/${id}/`);
  return { deleted: true };
}

// -----------------------------------------------------------------------------
// Users
// GET/POST /api/v1/users/
// -----------------------------------------------------------------------------
export async function listUsers() {
  if (USE_MOCK) {
    await wait(200);
    return users.map((u) => ({
      ...u,
      school: u.schoolId ? schools.find((s) => s.id === u.schoolId) : null,
    }));
  }
  return fetchAllPages("/users/");
}

export async function createUser(payload) {
  if (USE_MOCK) {
    await wait(300);
    const { password: _password, ...rest } = payload;
    const newUser = { id: 1000 + users.length, ...rest };
    users.push(newUser);
    return newUser;
  }
  const body = {
    ...payload,
    school: payload.school ?? payload.schoolId ?? null,
  };
  const { data } = await apiClient.post("/users/", body);
  return data;
}

export async function updateUser(id, payload) {
  if (USE_MOCK) {
    await wait(300);
    const target = users.find((u) => u.id === Number(id));
    if (!target) throw new Error("User not found.");
    const { password: _password, ...rest } = payload;
    Object.assign(target, rest);
    return {
      ...target,
      school: target.schoolId ? schools.find((s) => s.id === target.schoolId) : null,
    };
  }
  const body = { ...payload };
  if ("schoolId" in body && !("school" in body)) {
    body.school = body.schoolId;
  }
  const { data } = await apiClient.patch(`/users/${id}/`, body);
  return data;
}

export async function changeUserPassword(id, password) {
  if (USE_MOCK) {
    await wait(300);
    const target = users.find((u) => u.id === Number(id));
    if (!target) throw new Error("User not found.");
    return { updated: true };
  }
  const { data } = await apiClient.patch(`/users/${id}/`, { password });
  return data;
}

export async function deleteUser(id) {
  if (USE_MOCK) {
    await wait(300);
    const idx = users.findIndex((u) => u.id === Number(id));
    if (idx === -1) throw new Error("User not found.");
    users.splice(idx, 1);
    return { deleted: true };
  }
  await apiClient.delete(`/users/${id}/`);
  return { deleted: true };
}

// -----------------------------------------------------------------------------
// Fault Reports
// GET  /api/v1/faults/                (role-scoped: own school vs district-wide)
// POST /api/v1/faults/                (multipart/form-data, mandatory photo)
// GET  /api/v1/faults/:id/
// -----------------------------------------------------------------------------
function hydrateFault(f) {
  return {
    ...f,
    school: schools.find((s) => s.id === f.schoolId) || null,
    reporter: users.find((u) => u.id === f.reportedBy) || null,
    logs: maintenanceLogs
      .filter((l) => l.faultReportId === f.id)
      .map((l) => ({ ...l, officer: users.find((u) => u.id === l.updatedBy) || null }))
      .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt)),
  };
}

export async function listFaults({ user, filters = {} } = {}) {
  if (USE_MOCK) {
    await wait(300);
    let scoped = [...faultReports];
    if (user?.role === ROLES.SCHOOL_ADMIN) {
      scoped = scoped.filter((f) => f.schoolId === user.schoolId);
    }
    if (filters.district) {
      scoped = scoped.filter(
        (f) => schools.find((s) => s.id === f.schoolId)?.district === filters.district
      );
    }
    if (filters.category) scoped = scoped.filter((f) => f.category === filters.category);
    if (filters.severity) scoped = scoped.filter((f) => f.severity === filters.severity);
    if (filters.status) scoped = scoped.filter((f) => f.status === filters.status);
    if (filters.search) {
      const q = filters.search.toLowerCase();
      scoped = scoped.filter(
        (f) =>
          f.ticketId.toLowerCase().includes(q) ||
          f.location.toLowerCase().includes(q) ||
          f.description.toLowerCase().includes(q) ||
          (schools.find((s) => s.id === f.schoolId)?.name || "").toLowerCase().includes(q)
      );
    }
    return scoped
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .map(hydrateFault);
  }
  return fetchAllPages("/faults/", filters);
}

export async function getFault(id) {
  if (USE_MOCK) {
    await wait(200);
    const found = faultReports.find((f) => f.id === Number(id));
    return found ? hydrateFault(found) : null;
  }
  const { data } = await apiClient.get(`/faults/${id}/`);
  return data;
}

export async function submitFault({ user, category, severity, location, description, photoFile }) {
  if (USE_MOCK) {
    await wait(600);
    if (!photoFile) {
      const err = new Error("A defect photo is required before a ticket can be submitted.");
      throw err;
    }
    const { faultId } = nextIds();
    const record = {
      id: faultId,
      ticketId: generateTicketId(),
      schoolId: user.schoolId,
      reportedBy: user.id,
      category,
      severity,
      location,
      description,
      photoUrl: URL.createObjectURL(photoFile),
      status: "REPORTED",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    faultReports.unshift(record);
    return hydrateFault(record);
  }
  const form = new FormData();
  form.append("category", category);
  form.append("severity", severity);
  form.append("location", location);
  form.append("description", description);

  // School ID: Check schoolId on user or nested school object
  const schoolId =
    user?.schoolId ||
    user?.school_id ||
    user?.school?.id ||
    (typeof user?.school === "number" ? user.school : null);
  if (schoolId) {
    form.append("school", schoolId);
  }

  const userId = user?.id || user?.user_id;
  if (userId) {
    form.append("reported_by", userId);
  }

  // Client-generated ticket ID in case model requires it
  const ticketId = generateTicketId();
  form.append("ticket_id", ticketId);

  if (photoFile) {
    form.append("photoFile", photoFile);
    form.append("photo", photoFile);
  }

  console.info("[submitFault] Submitting to Django API POST /faults/...", {
    category,
    severity,
    location,
    schoolId,
    reported_by: userId,
    ticket_id: ticketId,
    photo: photoFile?.name,
  });

  try {
    const { data } = await apiClient.post("/faults/", form);
    console.info("[submitFault] Fault created successfully:", data);
    return data;
  } catch (error) {
    console.error("[submitFault] Django API error response:", error.response?.data || error.message);
    throw error;
  }
}

// -----------------------------------------------------------------------------
// Maintenance Logs / Status Transitions
// PATCH /api/v1/faults/:id/status/
// -----------------------------------------------------------------------------
export async function updateFaultStatus({ faultId, status, note, officer, photoFile }) {
  if (USE_MOCK) {
    await wait(400);
    const fault = faultReports.find((f) => f.id === Number(faultId));
    if (!fault) throw new Error("Ticket not found.");
    if (status === "RESOLVED" && !photoFile) {
      throw new Error("Attach a photo of the completed repair before marking this ticket as resolved.");
    }
    const resolutionPhotoUrl = photoFile ? URL.createObjectURL(photoFile) : null;
    fault.status = status;
    fault.updatedAt = new Date().toISOString();
    if (resolutionPhotoUrl) {
      fault.resolutionPhotoUrl = resolutionPhotoUrl;
    }
    const nid = nextIds().logId();
    maintenanceLogs.push({
      id: nid,
      faultReportId: fault.id,
      updatedBy: officer.id,
      status,
      note,
      photoUrl: resolutionPhotoUrl,
      createdAt: new Date().toISOString(),
    });
    return hydrateFault(fault);
  }

  if (photoFile) {
    const form = new FormData();
    form.append("status", status);
    form.append("note", note);
    form.append("photo", photoFile);
    form.append("resolution_photo", photoFile);
    const { data } = await apiClient.patch(`/faults/${faultId}/status/`, form);
    return data;
  }

  const { data } = await apiClient.patch(`/faults/${faultId}/status/`, { status, note });
  return data;
}

// -----------------------------------------------------------------------------
// Analytics
// GET /api/v1/analytics/summary/
// -----------------------------------------------------------------------------
export async function getAnalyticsSummary() {
  if (USE_MOCK) {
    await wait(250);
    const open = faultReports.filter((f) => !["RESOLVED", "REJECTED"].includes(f.status));
    const critical = faultReports.filter((f) => f.severity === "Critical" && !["RESOLVED", "REJECTED"].includes(f.status));
    const byCategory = {};
    const byDistrict = {};
    const byStatus = {};
    faultReports.forEach((f) => {
      byCategory[f.category] = (byCategory[f.category] || 0) + 1;
      const district = schools.find((s) => s.id === f.schoolId)?.district || "Unknown";
      byDistrict[district] = (byDistrict[district] || 0) + 1;
      byStatus[f.status] = (byStatus[f.status] || 0) + 1;
    });
    const resolved = faultReports.filter((f) => f.status === "RESOLVED");
    const avgResolutionDays =
      resolved.length > 0
        ? Math.round(
            resolved.reduce((sum, f) => {
              const days = (new Date(f.updatedAt) - new Date(f.createdAt)) / 86400000;
              return sum + days;
            }, 0) / resolved.length
          )
        : 0;
    return {
      totalTickets: faultReports.length,
      openTickets: open.length,
      criticalOpen: critical.length,
      resolvedTickets: resolved.length,
      avgResolutionDays,
      byCategory,
      byDistrict,
      byStatus,
    };
  }
  const { data } = await apiClient.get("/analytics/summary/");
  return data;
}
