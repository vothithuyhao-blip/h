// Enum Definitions
export enum AttendanceStatus {
  PRESENT = 'PRESENT',
  ABSENT = 'ABSENT',
  LATE = 'LATE',
  EXCUSED = 'EXCUSED'
}

export enum BehaviorType {
  PRAISE = 'PRAISE', // Was GOOD
  WARN = 'WARN'      // Was BAD
}

export enum TaskStatus {
  PENDING = 'PENDING',
  COMPLETED = 'COMPLETED'
}

export type TargetAudience = 'ALL' | 'PARENT' | 'STUDENT';

export type UserRole = 'TEACHER' | 'PARENT' | 'STUDENT';

// Domain Entities
export interface ClassInfo {
  id: string;
  name: string; // className
  grade: number;
  academicYear: string; // schoolYear
  homeroomTeacher: string;
  note?: string; // New field
}

export interface Parent {
  id: string;
  name: string; // fullName
  phone: string;
  email: string;
  relationship: string; // New field (e.g., Bố, Mẹ)
  studentId: string; // Simplification: 1-1 relationship for this demo
}

export interface Student {
  id: string;
  classId: string; // New field
  name: string; // fullName
  dob: string; // ISO Date
  gender: 'Nam' | 'Nữ';
  address: string;
  parentId?: string;
  status: 'Đang học' | 'Đã chuyển' | 'Nghỉ học'; // New field
}

export interface Attendance {
  id: string;
  classId: string; // New field
  studentId: string;
  date: string; // YYYY-MM-DD
  status: AttendanceStatus;
  note?: string;
}

export interface Behavior {
  id: string;
  studentId: string;
  date: string;
  type: BehaviorType;
  points: number; // Was score
  content: string; // Was description
}

export interface Announcement {
  id: string;
  classId: string;
  title: string;
  content: string;
  target: TargetAudience;
  pinned: boolean;
  createdAt: string; // ISO Date
}

export interface Document {
  id: string;
  classId: string;
  title: string;
  url: string;
  category: string; // e.g. "Nội quy", "Kế hoạch", "Biểu mẫu"
  createdAt: string;
}

export interface Task {
  id: string;
  classId: string;
  title: string;
  description: string;
  dueDate: string;
  requireReply: boolean;
  createdAt: string;
}

export interface TaskReply {
  id: string;
  taskId: string;
  studentId: string;
  parentId: string;
  replyText: string;
  attachmentsJson?: string; // Stored as JSON string or simple URL
  createdAt: string;
}

export interface MessageThread {
  id: string;
  threadKey: string; // linked to studentId or classId
  title: string; // Display name for the thread
  participantsJson: string; 
  lastMessageAt: string;
}

export interface Message {
  id: string;
  threadId: string;
  fromRole: UserRole;
  content: string;
  createdAt: string;
}

export interface StudentSummary {
    studentId: string;
    studentName: string;
    count: number;
}

export interface Report {
  startDate: string;
  endDate: string;
  attendance: {
    rate: number; // percentage 0-100
    present: number;
    absent: number;
    late: number;
    excused: number;
  };
  behavior: {
    praiseCount: number;
    warnCount: number;
    topPraised: StudentSummary[];
    topWarned: StudentSummary[];
  };
  tasks: {
    totalDue: number;
    overdueCount: number;
    parentResponseCount: number;
    responseRate: number;
  };
}