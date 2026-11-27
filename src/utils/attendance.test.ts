import { describe, it, expect } from 'vitest';
import {
  calculateAttendancePercentage,
  calculateClassesNeeded,
  calculateSafeSkips,
  evaluateOverallAttendance,
  evaluateSubjectAttendance,
  getAttendanceStatus,
} from './attendance';
import { AttendanceSubject } from '../types';

describe('Attendance Calculation Engine', () => {
  it('calculates exact rounded attendance percentages', () => {
    expect(calculateAttendancePercentage(30, 40)).toBe(75.0);
    expect(calculateAttendancePercentage(27, 40)).toBe(67.5);
    expect(calculateAttendancePercentage(0, 0)).toBe(0);
  });

  it('computes classes needed to reach 75% threshold accurately', () => {
    // Currently 26/40 = 65%. Need (0.75*40 - 26) / 0.25 = 4 / 0.25 = 16 consecutive classes -> 42/56 = 75%
    expect(calculateClassesNeeded(26, 40, 75)).toBe(16);
    // Already above threshold: 34/40 = 85%
    expect(calculateClassesNeeded(34, 40, 75)).toBe(0);
  });

  it('computes safe skip buffer without falling below threshold', () => {
    // 36/40 = 90%. Max total = 36 / 0.75 = 48 -> safe skips = 8 (36/48 = 75%)
    expect(calculateSafeSkips(36, 40, 75)).toBe(8);
    // Below threshold -> 0 safe skips
    expect(calculateSafeSkips(25, 40, 75)).toBe(0);
  });

  it('classifies attendance status with clear semantic labels', () => {
    expect(getAttendanceStatus(71.2, 75).status).toBe('critical');
    expect(getAttendanceStatus(77.5, 75).status).toBe('approaching');
    expect(getAttendanceStatus(86.0, 75).status).toBe('healthy');
  });

  it('evaluates overall and subject-level attendance consistently', () => {
    const mockSubjects: AttendanceSubject[] = [
      {
        id: '1',
        courseCode: 'CS501',
        courseName: 'DBMS',
        faculty: 'Dr. Rao',
        attended: 30,
        total: 40,
        requiredPercentage: 75,
      },
      {
        id: '2',
        courseCode: 'CS502',
        courseName: 'OS',
        faculty: 'Prof. Mehta',
        attended: 34,
        total: 40,
        requiredPercentage: 75,
      },
    ];

    const sub1 = evaluateSubjectAttendance(mockSubjects[0]);
    expect(sub1.percentage).toBe(75);
    expect(sub1.status).toBe('approaching');

    const overall = evaluateOverallAttendance(mockSubjects, 75);
    expect(overall.totalAttended).toBe(64);
    expect(overall.totalClasses).toBe(80);
    expect(overall.percentage).toBe(80);
    expect(overall.status).toBe('healthy');
  });
});
