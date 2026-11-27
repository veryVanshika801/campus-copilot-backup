export interface StudentProfile {
  id: string;
  name: string;
  email: string;
  usn: string;
  department: string;
  semester: string;
  avatarUrl: string;
  university: string;
}

export type AssignmentStatus = 'pending' | 'completed' | 'overdue';
export type PriorityLevel = 'high' | 'medium' | 'low';

export interface Assignment {
  id: string;
  title: string;
  courseCode: string;
  courseName: string;
  dueDate: string;
  status: AssignmentStatus;
  priority: PriorityLevel;
  description: string;
}

export interface Examination {
  id: string;
  courseCode: string;
  courseName: string;
  date: string;
  time: string;
  venue: string;
  seatNumber: string;
  syllabusUnits: string[];
  daysRemaining: number;
}

export interface AttendanceSubject {
  id: string;
  courseCode: string;
  courseName: string;
  faculty: string;
  attended: number;
  total: number;
  requiredPercentage: number;
}

export type Weekday = 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday';

export interface TimetableSlot {
  id: string;
  day: Weekday;
  startTime: string;
  endTime: string;
  courseCode: string;
  courseName: string;
  faculty: string;
  room: string;
  type: 'Lecture' | 'Lab' | 'Tutorial' | 'Free';
  colorKey: 'orange' | 'amber' | 'neutral' | 'green' | 'red';
}

export type DocumentCategory =
  | 'Examination Notices'
  | 'Attendance Policies'
  | 'Assignment Notices'
  | 'Academic Regulations'
  | 'Campus Event Notices';

export type DocumentStatus = 'Indexed' | 'Processing' | 'Conflict Flagged';

export interface CampusDocument {
  id: string;
  title: string;
  fileName: string;
  uploadDate: string;
  category: DocumentCategory;
  status: DocumentStatus;
  pageCount: number;
  sizeLabel: string;
  summary: string;
  keyClauses: string[];
}

export interface DocumentInsight {
  id: string;
  type: 'Important Date' | 'Deadline' | 'Exam Change' | 'Conflicting Notice';
  title: string;
  detail: string;
  sourceDoc: string;
  dateLabel: string;
  severity: 'info' | 'warning' | 'critical';
}

export interface SourceCitation {
  id: string;
  documentTitle: string;
  section: string;
  page: number;
  excerpt: string;
}

export interface AgentActivityStep {
  step: string;
  detail: string;
  status: 'done' | 'active';
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  citations?: SourceCitation[];
  agentTrace?: AgentActivityStep[];
  attachedFile?: string;
}

export interface ChatThread {
  id: string;
  title: string;
  updatedAt: string;
  messages: ChatMessage[];
}

export interface StudyTask {
  id: string;
  title: string;
  courseCode: string;
  courseName: string;
  day: string;
  timeSlot: string;
  durationMinutes: number;
  completed: boolean;
  priority: PriorityLevel;
}

export interface SubjectGoal {
  id: string;
  courseCode: string;
  courseName: string;
  completedHours: number;
  targetHours: number;
}

export type EventCategory =
  | 'Technical'
  | 'Cultural'
  | 'Sports'
  | 'Workshops'
  | 'Hackathons'
  | 'Seminars';

export interface CampusEvent {
  id: string;
  title: string;
  date: string;
  time: string;
  venue: string;
  category: EventCategory;
  description: string;
  imageUrl: string;
  organizer: string;
  seatsLeft: number;
  registered: boolean;
}

export type NotificationCategory =
  | 'Assignment'
  | 'Examination'
  | 'Attendance'
  | 'Notice'
  | 'Event'
  | 'Conflict';

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  category: NotificationCategory;
  timestamp: string;
  read: boolean;
  actionRoute?: string;
}

export interface UserSettings {
  theme: 'light' | 'dark';
  reducedMotion: boolean;
  highContrast: boolean;
  emailAlerts: boolean;
  attendanceWarnings: boolean;
  examReminders: boolean;
  eventDigests: boolean;
  attendanceThreshold: number;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  description?: string;
}
