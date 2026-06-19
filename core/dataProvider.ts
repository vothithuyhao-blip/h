import { 
  Announcement, Attendance, AttendanceStatus, Behavior, ClassInfo, 
  Document, Message, MessageThread, Parent, Report, Student, 
  Task, TaskReply, UserRole 
} from "./types";

export interface IDataProvider {
  seedData(): void;

  // Generic-ish CRUD (Typed for specific entities for clarity)
  getClassInfo(): Promise<ClassInfo>;
  updateClassInfo(info: ClassInfo): Promise<ClassInfo>;

  listStudents(): Promise<Student[]>;
  getStudent(id: string): Promise<Student | undefined>;
  addStudent(student: Omit<Student, 'id'>): Promise<Student>;
  updateStudent(student: Student): Promise<Student>;
  removeStudent(id: string): Promise<void>;

  listParents(): Promise<Parent[]>;
  addParent(parent: Omit<Parent, 'id'>): Promise<Parent>;
  updateParent(parent: Parent): Promise<Parent>;
  removeParent(id: string): Promise<void>;

  // Attendance
  // Get attendance for a specific class on a specific date
  getAttendance(classId: string, date: string): Promise<Attendance[]>;
  
  // Bulk save attendance
  markAttendance(payload: {
    classId: string;
    date: string;
    items: { studentId: string; status: AttendanceStatus; note?: string }[];
  }): Promise<void>;

  // Get history for a specific student
  listAttendanceByStudent(studentId: string, startDate: string, endDate: string): Promise<Attendance[]>;

  // Behavior
  getBehaviors(filter?: { studentId?: string; startDate?: string; endDate?: string }): Promise<Behavior[]>;
  addBehavior(data: Omit<Behavior, 'id'>): Promise<Behavior>;
  updateBehavior(data: Behavior): Promise<Behavior>;
  removeBehavior(id: string): Promise<void>;

  // Announcements
  listAnnouncements(): Promise<Announcement[]>;
  addAnnouncement(announcement: Omit<Announcement, 'id'>): Promise<Announcement>;
  updateAnnouncement(announcement: Announcement): Promise<Announcement>;
  removeAnnouncement(id: string): Promise<void>;

  // Documents
  listDocuments(): Promise<Document[]>;
  addDocument(doc: Omit<Document, 'id'>): Promise<Document>;
  updateDocument(doc: Document): Promise<Document>;
  removeDocument(id: string): Promise<void>;

  // Tasks
  listTasks(): Promise<Task[]>;
  addTask(task: Omit<Task, 'id'>): Promise<Task>;
  updateTask(task: Task): Promise<Task>;
  removeTask(id: string): Promise<void>;
  
  // Task Replies
  replyTask(reply: Omit<TaskReply, 'id'>): Promise<TaskReply>;
  getTaskReplies(taskId: string): Promise<TaskReply[]>;

  // Messaging
  listThreads(): Promise<MessageThread[]>;
  getOrCreateThread(threadKey: string, title: string): Promise<MessageThread>;
  getMessages(threadId: string): Promise<Message[]>;
  sendMessage(threadId: string, fromRole: UserRole, content: string): Promise<Message>;

  // Reports
  reportsWeekly(startDate: string): Promise<Report>;
  reportsMonthly(month: number, year: number): Promise<Report>;
}