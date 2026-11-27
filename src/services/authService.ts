import { INITIAL_STUDENT_PROFILE } from '../data/mockData';
import { StudentProfile } from '../types';
import { API_CONFIG, apiRequest } from './api';

export interface LoginPayload {
  usn: string;
  password: string;
  rememberMe: boolean;
}

export interface SignupPayload {
  name: string;
  email: string;
  usn: string;
  department: string;
  semester: string;
  password: string;
}

export interface AuthResponse {
  user: StudentProfile;
  token: string;
  isDemo: boolean;
}

interface RawBackendUser extends Partial<StudentProfile> {
  studentId?: string;
}

function normalizeUser(raw: RawBackendUser): StudentProfile {
  return {
    ...INITIAL_STUDENT_PROFILE,
    ...raw,
    usn: raw.usn || raw.studentId || INITIAL_STUDENT_PROFILE.usn,
  };
}

export const authService = {
  async login(payload: LoginPayload): Promise<AuthResponse> {
    const cleanUsn = payload.usn.trim().toUpperCase();
    const result = await apiRequest<{ user: RawBackendUser; token: string; isDemo?: boolean }>(
      API_CONFIG.endpoints.login,
      {
        method: 'POST',
        body: JSON.stringify({
          usn: cleanUsn,
          identifier: cleanUsn,
          password: payload.password,
        }),
      },
      async () => {
        await new Promise((resolve) => setTimeout(resolve, 450));
        return {
          user: {
            ...INITIAL_STUDENT_PROFILE,
            usn: cleanUsn || INITIAL_STUDENT_PROFILE.usn,
          },
          token: 'demo-session-token',
          isDemo: true,
        };
      }
    );

    return {
      user: normalizeUser(result.data.user),
      token: result.data.token,
      isDemo: Boolean(result.data.isDemo),
    };
  },

  async signup(payload: SignupPayload): Promise<AuthResponse> {
    const cleanUsn = payload.usn.trim().toUpperCase();
    const result = await apiRequest<{ user: RawBackendUser; token: string; isDemo?: boolean }>(
      API_CONFIG.endpoints.signup,
      {
        method: 'POST',
        body: JSON.stringify({
          name: payload.name,
          email: payload.email,
          usn: cleanUsn,
          studentId: cleanUsn,
          department: payload.department,
          semester: payload.semester,
          password: payload.password,
        }),
      },
      async () => {
        await new Promise((resolve) => setTimeout(resolve, 500));
        return {
          user: {
            ...INITIAL_STUDENT_PROFILE,
            name: payload.name.trim(),
            email: payload.email.trim(),
            usn: cleanUsn,
            department: payload.department,
            semester: payload.semester,
          },
          token: 'demo-session-token',
          isDemo: true,
        };
      }
    );

    return {
      user: normalizeUser(result.data.user),
      token: result.data.token,
      isDemo: Boolean(result.data.isDemo),
    };
  },
};
