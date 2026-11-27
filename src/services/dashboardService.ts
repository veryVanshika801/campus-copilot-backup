import {
  INITIAL_ASSIGNMENTS,
  INITIAL_ATTENDANCE,
  INITIAL_EVENTS,
  INITIAL_EXAMINATIONS,
  INITIAL_NOTIFICATIONS,
  INITIAL_TIMETABLE,
} from '../data/mockData';
import {
  Assignment,
  AttendanceSubject,
  CampusEvent,
  Examination,
  NotificationItem,
  TimetableSlot,
} from '../types';
import { API_CONFIG, apiRequest } from './api';

export interface DashboardPayload {
  assignments: Assignment[];
  examinations: Examination[];
  attendance: AttendanceSubject[];
  timetable: TimetableSlot[];
  events: CampusEvent[];
  notifications: NotificationItem[];
}

export const dashboardService = {
  async fetchDashboardSummary(): Promise<DashboardPayload> {
    const result = await apiRequest<DashboardPayload>(
      API_CONFIG.endpoints.dashboard,
      { method: 'GET' },
      async () => ({
        assignments: INITIAL_ASSIGNMENTS,
        examinations: INITIAL_EXAMINATIONS,
        attendance: INITIAL_ATTENDANCE,
        timetable: INITIAL_TIMETABLE,
        events: INITIAL_EVENTS,
        notifications: INITIAL_NOTIFICATIONS,
      })
    );
    return result.data;
  },

  async fetchAttendance(): Promise<AttendanceSubject[]> {
    const result = await apiRequest<AttendanceSubject[]>(
      API_CONFIG.endpoints.attendance,
      { method: 'GET' },
      () => INITIAL_ATTENDANCE
    );
    return result.data;
  },

  async fetchTimetable(): Promise<TimetableSlot[]> {
    const result = await apiRequest<TimetableSlot[]>(
      API_CONFIG.endpoints.timetable,
      { method: 'GET' },
      () => INITIAL_TIMETABLE
    );
    return result.data;
  },

  async fetchAssignments(): Promise<Assignment[]> {
    const result = await apiRequest<Assignment[]>(
      API_CONFIG.endpoints.assignments,
      { method: 'GET' },
      () => INITIAL_ASSIGNMENTS
    );
    return result.data;
  },

  async fetchEvents(): Promise<CampusEvent[]> {
    const result = await apiRequest<CampusEvent[]>(
      API_CONFIG.endpoints.events,
      { method: 'GET' },
      () => INITIAL_EVENTS
    );
    return result.data;
  },

  async fetchNotifications(): Promise<NotificationItem[]> {
    const result = await apiRequest<NotificationItem[]>(
      API_CONFIG.endpoints.notifications,
      { method: 'GET' },
      () => INITIAL_NOTIFICATIONS
    );
    return result.data;
  },
};
