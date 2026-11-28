import { getToken, clearSession } from "./auth";
import { handleDemoFallback } from "./demoFallback";

const BASE_URL = import.meta.env.VITE_API_URL ?? "";
const IS_STATIC_PREVIEW =
  typeof window !== "undefined" && window.location.hostname.endsWith("github.io");

export class ApiError extends Error {
  constructor(message, { status, fields } = {}) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.fields = fields ?? {};
  }
}

async function request(path, { method = "GET", body, signal } = {}) {
  if (IS_STATIC_PREVIEW) {
    try {
      return handleDemoFallback(path, { method, body });
    } catch (err) {
      throw new ApiError(err.message, { status: err.status ?? 400 });
    }
  }

  const token = getToken();
  const headers = {};
  if (body) headers["Content-Type"] = "application/json";
  if (token) headers.Authorization = `Bearer ${token}`;

  let response;

  try {
    response = await fetch(`${BASE_URL}${path}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
      signal,
    });
  } catch (error) {
    if (error.name === "AbortError") throw error;
    throw new ApiError("Tidak dapat menghubungi server. Periksa koneksi Anda.");
  }

  const isJson = response.headers.get("content-type")?.includes("application/json");
  const payload = isJson ? await response.json() : null;

  if (!response.ok) {
    if (response.status === 401 && token) {
      clearSession();
      if (window.location.pathname !== "/login") window.location.assign("/login");
    }
    throw new ApiError(payload?.error ?? "Permintaan gagal diproses", {
      status: response.status,
      fields: payload?.fields,
    });
  }

  return payload;
}

/* ── Publik ─────────────────────────────────────────────── */

export function getPackages(signal) {
  return request("/api/packages", { signal }).then((res) => res.data);
}

export function createRegistration(data) {
  return request("/api/registrations", { method: "POST", body: data }).then((res) => res.data);
}

/* ── Auth ───────────────────────────────────────────────── */

export function login(email, password) {
  return request("/api/auth/login", { method: "POST", body: { email, password } }).then(
    (res) => res.data
  );
}

export function getMe() {
  return request("/api/auth/me").then((res) => res.data);
}

/* ── Admin: peserta ─────────────────────────────────────── */

export function getStudents({ status, q } = {}) {
  const params = new URLSearchParams();
  if (status) params.set("status", status);
  if (q) params.set("q", q);
  const query = params.toString();
  return request(`/api/admin/students${query ? `?${query}` : ""}`).then((res) => res.data);
}

export function setStudentPrice(id, data) {
  return request(`/api/admin/students/${id}/price`, { method: "POST", body: data }).then(
    (res) => res.data
  );
}

export function confirmStudentPayment(id) {
  return request(`/api/admin/students/${id}/confirm`, { method: "POST" }).then(
    (res) => res.data
  );
}

export function renewStudent(id) {
  return request(`/api/admin/students/${id}/renew`, { method: "POST" }).then((res) => res.data);
}

export function assignTeacher(id, teacherId) {
  return request(`/api/admin/students/${id}/teacher`, {
    method: "POST",
    body: { teacherId },
  }).then((res) => res.data);
}

export function deactivateStudent(id) {
  return request(`/api/admin/students/${id}`, { method: "DELETE" }).then((res) => res.data);
}

/* ── Admin: pengajar ────────────────────────────────────── */

export function getTeachers() {
  return request("/api/admin/teachers").then((res) => res.data);
}

export function createTeacher(data) {
  return request("/api/admin/teachers", { method: "POST", body: data }).then((res) => res.data);
}

export function updateTeacher(id, data) {
  return request(`/api/admin/teachers/${id}`, { method: "PUT", body: data }).then(
    (res) => res.data
  );
}

export function deleteTeacher(id) {
  return request(`/api/admin/teachers/${id}`, { method: "DELETE" }).then((res) => res.data);
}

/* ── Admin: payroll ─────────────────────────────────────── */export function getPayroll(month) {
  const query = month ? `?month=${encodeURIComponent(month)}` : "";
  return request(`/api/admin/payroll${query}`).then((res) => res.data);
}

export function payPayroll(teacherId, month) {
  return request(`/api/admin/payroll/${teacherId}/pay`, {
    method: "POST",
    body: { month },
  }).then((res) => res.data);
}

/* ── Pengajar ───────────────────────────────────────────── */

export function getMyStudents() {
  return request("/api/teacher/students").then((res) => res.data);
}

export function completeSession(studentId, catatanProgres) {
  return request(`/api/teacher/students/${studentId}/complete`, {
    method: "POST",
    body: { catatanProgres },
  }).then((res) => res.data);
}

export function updateMeetingLink(studentId, meetingLink) {
  return request(`/api/teacher/students/${studentId}/link`, {
    method: "PUT",
    body: { meetingLink },
  }).then((res) => res.data);
}

export function getMyHistory(month) {
  const query = month ? `?month=${encodeURIComponent(month)}` : "";
  return request(`/api/teacher/history${query}`).then((res) => res.data);
}
