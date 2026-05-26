/**
 * Appointment store backed by Express.js + MySQL API.
 * All methods are async and return Promises.
 */

import { apiFetch } from "./auth";

export const appointmentStore = {
  /** Get all appointments */
  async getAll() {
    try {
      const res = await apiFetch("/api/appointments");
      const json = await res.json();
      return json.data || [];
    } catch {
      return [];
    }
  },

  /** Get appointments for a specific user (by email or name) */
  async getByUser(userIdentifier) {
    if (!userIdentifier) return [];
    try {
      const isEmail = userIdentifier.includes("@");
      const param = isEmail
        ? `email=${encodeURIComponent(userIdentifier)}`
        : `name=${encodeURIComponent(userIdentifier)}`;
      const res = await apiFetch(`/api/appointments/user?${param}`);
      const json = await res.json();
      return json.data || [];
    } catch {
      return [];
    }
  },

  /** Add a new appointment – returns the created appointment */
  async add({ patient, patientEmail, service, date, time, notes }) {
    try {
      const res = await apiFetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ patient, patientEmail, service, date, time, notes }),
      });
      const json = await res.json();
      return json.appointment || null;
    } catch {
      return null;
    }
  },

  /** Update the status of an appointment */
  async updateStatus(appointmentId, newStatus, handledBy) {
    try {
      await apiFetch(`/api/appointments/${appointmentId}/status`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus, handledBy: handledBy || "" }),
      });
    } catch {
      // silent fail
    }
  },

  /** Delete an appointment */
  async remove(appointmentId) {
    try {
      await apiFetch(`/api/appointments/${appointmentId}`, {
        method: "DELETE",
      });
    } catch {
      // silent fail
    }
  },

  /** Get counts for dashboard stats */
  async getStats() {
    try {
      const res = await apiFetch("/api/appointments/stats");
      const json = await res.json();
      return json.data || { total: 0, scheduled: 0, inProgress: 0, completed: 0, cancelled: 0 };
    } catch {
      return { total: 0, scheduled: 0, inProgress: 0, completed: 0, cancelled: 0 };
    }
  },
};
