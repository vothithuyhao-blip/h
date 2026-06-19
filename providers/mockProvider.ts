import { IDataProvider } from "../core/dataProvider";
import { 
  Announcement, Attendance, AttendanceStatus, Behavior, BehaviorType, 
  ClassInfo, Document, Message, MessageThread, Parent, Report, Student, Task, TaskReply, UserRole, StudentSummary 
} from "../core/types";

const STORAGE_KEY = 'homeroom_app_db_v1';
const DELAY_MS = 300; // Simulate network latency

interface DB {
  classInfo: ClassInfo;
  students: Student[];
  parents: Parent[];
  attendance: Attendance[];
  behaviors: Behavior[];
  announcements: Announcement[];
  documents: Document[];
  tasks: Task[];
  taskReplies: TaskReply[];
  threads: MessageThread[];
  messages: Message[];
}

const INITIAL_DB: DB = {
  classInfo: {
    id: 'c1',
    name: '10A3', // Updated to 10A3
    grade: 10,
    academicYear: '2024-2025',
    homeroomTeacher: 'Nguyễn Văn Teacher',
    note: 'Ngôi nhà chung 10A3'
  },
  students: [],
  parents: [],
  attendance: [],
  behaviors: [],
  announcements: [],
  documents: [],
  tasks: [],
  taskReplies: [],
  threads: [],
  messages: []
};

// Helper to generate IDs
const uuid = () => Math.random().toString(36).substr(2, 9);
const delay = () => new Promise(resolve => setTimeout(resolve, DELAY_MS));

export class MockProvider implements IDataProvider {
  private getDB(): DB {
    const str = localStorage.getItem(STORAGE_KEY);
    return str ? JSON.parse(str) : INITIAL_DB;
  }

  private saveDB(db: DB) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  }

  seedData() {
    const db = this.getDB();
    // Reset if class name doesn't match requirement (optional, but good for demo consistency)
    if (db.classInfo.name !== '10A3') {
        db.classInfo.name = '10A3';
        db.classInfo.note = 'Ngôi nhà chung 10A3';
        this.saveDB(db);
    }

    if (db.students.length === 0) {
      console.log("Seeding data...");
      const students: Student[] = [
        { id: 's1', classId: 'c1', name: 'Trần Văn An', dob: '2008-01-15', gender: 'Nam', address: 'Hà Nội', status: 'Đang học' },
        { id: 's2', classId: 'c1', name: 'Lê Thị Bình', dob: '2008-03-20', gender: 'Nữ', address: 'Hà Nội', status: 'Đang học' },
        { id: 's3', classId: 'c1', name: 'Phạm Minh Chính', dob: '2008-05-10', gender: 'Nam', address: 'Hà Nội', status: 'Đang học' },
      ];
      
      const parents: Parent[] = [
        { id: 'p1', name: 'Trần Văn Bố', phone: '0901234567', email: 'bo.an@example.com', relationship: 'Bố', studentId: 's1' },
        { id: 'p2', name: 'Lê Thị Mẹ', phone: '0902345678', email: 'me.binh@example.com', relationship: 'Mẹ', studentId: 's2' },
      ];

      const today = new Date().toISOString().split('T')[0];
      const attendance: Attendance[] = [
        { id: uuid(), classId: 'c1', studentId: 's1', date: today, status: AttendanceStatus.PRESENT },
        { id: uuid(), classId: 'c1', studentId: 's2', date: today, status: AttendanceStatus.LATE, note: 'Xe hỏng' },
      ];

      const behaviors: Behavior[] = [
        { id: uuid(), studentId: 's1', date: today, type: BehaviorType.PRAISE, points: 10, content: 'Phát biểu xây dựng bài' }
      ];

      const announcements: Announcement[] = [
          { id: uuid(), classId: 'c1', title: 'Họp phụ huynh đầu năm', content: 'Kính mời PHHS tham dự họp vào 8h sáng Chủ Nhật.', target: 'PARENT', pinned: true, createdAt: new Date().toISOString() }
      ];

      const documents: Document[] = [
          { id: uuid(), classId: 'c1', title: 'Nội quy lớp học', url: '#', category: 'Nội quy', createdAt: new Date().toISOString() },
          { id: uuid(), classId: 'c1', title: 'Thời khóa biểu HK1', url: '#', category: 'Kế hoạch', createdAt: new Date().toISOString() }
      ];

      const tasks: Task[] = [
        { id: uuid(), classId: 'c1', title: 'Nộp ảnh thẻ', description: 'Yêu cầu các em nộp 2 ảnh 3x4 để làm thẻ học sinh.', dueDate: '2024-10-01', requireReply: true, createdAt: new Date().toISOString() },
        { id: uuid(), classId: 'c1', title: 'Bài tập Toán cuối tuần', description: 'Làm bài 1-5 trang 42 SGK.', dueDate: '2024-10-05', requireReply: false, createdAt: new Date().toISOString() }
      ];

      // Seed Message Thread for s1
      const threadId = uuid();
      const threads: MessageThread[] = [
        { 
          id: threadId, 
          threadKey: 's1', // Linked to student 1
          title: 'PHHS Trần Văn An', 
          participantsJson: JSON.stringify(['TEACHER', 'PARENT']), 
          lastMessageAt: new Date().toISOString() 
        }
      ];
      
      const messages: Message[] = [
        { id: uuid(), threadId, fromRole: 'TEACHER', content: 'Chào phụ huynh em An, em dạo này học tốt lắm.', createdAt: new Date(Date.now() - 86400000).toISOString() },
        { id: uuid(), threadId, fromRole: 'PARENT', content: 'Cảm ơn thầy, gia đình sẽ nhắc nhở cháu thêm.', createdAt: new Date().toISOString() }
      ];

      this.saveDB({ ...db, students, parents, attendance, behaviors, announcements, documents, tasks, threads, messages });
    }
  }

  // --- Implementation ---

  async getClassInfo(): Promise<ClassInfo> {
    await delay();
    return this.getDB().classInfo;
  }

  async updateClassInfo(info: ClassInfo): Promise<ClassInfo> {
    await delay();
    const db = this.getDB();
    db.classInfo = info;
    this.saveDB(db);
    return info;
  }

  async listStudents(): Promise<Student[]> {
    await delay();
    return this.getDB().students;
  }

  async getStudent(id: string): Promise<Student | undefined> {
    await delay();
    return this.getDB().students.find(s => s.id === id);
  }

  async addStudent(student: Omit<Student, 'id'>): Promise<Student> {
    await delay();
    const db = this.getDB();
    const newStudent = { ...student, id: uuid() };
    db.students.push(newStudent);
    this.saveDB(db);
    return newStudent;
  }

  async updateStudent(student: Student): Promise<Student> {
    await delay();
    const db = this.getDB();
    db.students = db.students.map(s => s.id === student.id ? student : s);
    this.saveDB(db);
    return student;
  }

  async removeStudent(id: string): Promise<void> {
    await delay();
    const db = this.getDB();
    db.students = db.students.filter(s => s.id !== id);
    this.saveDB(db);
  }

  async listParents(): Promise<Parent[]> {
    await delay();
    return this.getDB().parents;
  }

  async addParent(parent: Omit<Parent, 'id'>): Promise<Parent> {
    await delay();
    const db = this.getDB();
    const newItem = { ...parent, id: uuid() };
    db.parents.push(newItem);
    this.saveDB(db);
    return newItem;
  }

  async updateParent(parent: Parent): Promise<Parent> {
    await delay();
    const db = this.getDB();
    db.parents = db.parents.map(p => p.id === parent.id ? parent : p);
    this.saveDB(db);
    return parent;
  }

  async removeParent(id: string): Promise<void> {
    await delay();
    const db = this.getDB();
    db.parents = db.parents.filter(p => p.id !== id);
    this.saveDB(db);
  }

  async getAttendance(classId: string, date: string): Promise<Attendance[]> {
    await delay();
    return this.getDB().attendance.filter(a => a.date === date && a.classId === classId);
  }

  async markAttendance(payload: {
    classId: string;
    date: string;
    items: { studentId: string; status: AttendanceStatus; note?: string }[];
  }): Promise<void> {
    await delay();
    const db = this.getDB();
    
    payload.items.forEach(item => {
      const existingIdx = db.attendance.findIndex(
        a => a.classId === payload.classId && a.date === payload.date && a.studentId === item.studentId
      );

      if (existingIdx >= 0) {
        db.attendance[existingIdx] = {
          ...db.attendance[existingIdx],
          status: item.status,
          note: item.note
        };
      } else {
        db.attendance.push({
          id: uuid(),
          classId: payload.classId,
          studentId: item.studentId,
          date: payload.date,
          status: item.status,
          note: item.note
        });
      }
    });

    this.saveDB(db);
  }

  async listAttendanceByStudent(studentId: string, startDate: string, endDate: string): Promise<Attendance[]> {
    await delay();
    const start = new Date(startDate);
    const end = new Date(endDate);
    return this.getDB().attendance.filter(a => {
      const d = new Date(a.date);
      return a.studentId === studentId && d >= start && d <= end;
    });
  }

  async getBehaviors(filter?: { studentId?: string; startDate?: string; endDate?: string }): Promise<Behavior[]> {
    await delay();
    const db = this.getDB();
    let result = db.behaviors;

    if (filter?.studentId) {
      result = result.filter(b => b.studentId === filter.studentId);
    }

    if (filter?.startDate && filter?.endDate) {
      const start = new Date(filter.startDate);
      const end = new Date(filter.endDate);
      result = result.filter(b => {
        const d = new Date(b.date);
        return d >= start && d <= end;
      });
    }

    return result;
  }

  async addBehavior(data: Omit<Behavior, 'id'>): Promise<Behavior> {
    await delay();
    const db = this.getDB();
    const newBehavior = { ...data, id: uuid() };
    db.behaviors.push(newBehavior);
    this.saveDB(db);
    return newBehavior;
  }

  async updateBehavior(data: Behavior): Promise<Behavior> {
    await delay();
    const db = this.getDB();
    db.behaviors = db.behaviors.map(b => b.id === data.id ? data : b);
    this.saveDB(db);
    return data;
  }

  async removeBehavior(id: string): Promise<void> {
    await delay();
    const db = this.getDB();
    db.behaviors = db.behaviors.filter(b => b.id !== id);
    this.saveDB(db);
  }

  async listAnnouncements(): Promise<Announcement[]> {
    await delay();
    // Sort: Pinned first, then CreatedAt Descending
    return this.getDB().announcements.sort((a, b) => {
        if (a.pinned === b.pinned) {
            return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        }
        return a.pinned ? -1 : 1;
    });
  }

  async addAnnouncement(announcement: Omit<Announcement, 'id'>): Promise<Announcement> {
    await delay();
    const db = this.getDB();
    const newItem = { ...announcement, id: uuid() };
    db.announcements.push(newItem);
    this.saveDB(db);
    return newItem;
  }

  async updateAnnouncement(announcement: Announcement): Promise<Announcement> {
    await delay();
    const db = this.getDB();
    db.announcements = db.announcements.map(a => a.id === announcement.id ? announcement : a);
    this.saveDB(db);
    return announcement;
  }

  async removeAnnouncement(id: string): Promise<void> {
    await delay();
    const db = this.getDB();
    db.announcements = db.announcements.filter(a => a.id !== id);
    this.saveDB(db);
  }

  async listDocuments(): Promise<Document[]> {
    await delay();
    return this.getDB().documents.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  async addDocument(doc: Omit<Document, 'id'>): Promise<Document> {
    await delay();
    const db = this.getDB();
    const newItem = { ...doc, id: uuid() };
    db.documents.push(newItem);
    this.saveDB(db);
    return newItem;
  }

  async updateDocument(doc: Document): Promise<Document> {
    await delay();
    const db = this.getDB();
    db.documents = db.documents.map(d => d.id === doc.id ? doc : d);
    this.saveDB(db);
    return doc;
  }

  async removeDocument(id: string): Promise<void> {
     await delay();
     const db = this.getDB();
     db.documents = db.documents.filter(d => d.id !== id);
     this.saveDB(db);
  }

  async listTasks(): Promise<Task[]> {
    await delay();
    return this.getDB().tasks.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  async addTask(task: Omit<Task, 'id'>): Promise<Task> {
    await delay();
    const db = this.getDB();
    const newItem = { ...task, id: uuid() };
    db.tasks.push(newItem);
    this.saveDB(db);
    return newItem;
  }

  async updateTask(task: Task): Promise<Task> {
    await delay();
    const db = this.getDB();
    db.tasks = db.tasks.map(t => t.id === task.id ? task : t);
    this.saveDB(db);
    return task;
  }

  async removeTask(id: string): Promise<void> {
    await delay();
    const db = this.getDB();
    db.tasks = db.tasks.filter(t => t.id !== id);
    // Also remove replies
    db.taskReplies = db.taskReplies.filter(r => r.taskId !== id);
    this.saveDB(db);
  }

  async replyTask(reply: Omit<TaskReply, 'id'>): Promise<TaskReply> {
    await delay();
    const db = this.getDB();
    const newItem = { ...reply, id: uuid() };
    
    const existingIdx = db.taskReplies.findIndex(r => r.taskId === reply.taskId && r.studentId === reply.studentId);
    if (existingIdx >= 0) {
      const updated = { ...db.taskReplies[existingIdx], ...reply };
      db.taskReplies[existingIdx] = updated;
      this.saveDB(db);
      return updated;
    }

    db.taskReplies.push(newItem);
    this.saveDB(db);
    return newItem;
  }

  async getTaskReplies(taskId: string): Promise<TaskReply[]> {
    await delay();
    return this.getDB().taskReplies.filter(r => r.taskId === taskId);
  }

  async listThreads(): Promise<MessageThread[]> {
    await delay();
    return this.getDB().threads.sort((a, b) => new Date(b.lastMessageAt).getTime() - new Date(a.lastMessageAt).getTime());
  }

  async getOrCreateThread(threadKey: string, title: string): Promise<MessageThread> {
    await delay();
    const db = this.getDB();
    const existing = db.threads.find(t => t.threadKey === threadKey);
    if (existing) return existing;

    const newThread: MessageThread = {
        id: uuid(),
        threadKey,
        title,
        participantsJson: JSON.stringify(['TEACHER', 'PARENT']),
        lastMessageAt: new Date().toISOString()
    };
    db.threads.push(newThread);
    this.saveDB(db);
    return newThread;
  }

  async getMessages(threadId: string): Promise<Message[]> {
    await delay();
    return this.getDB().messages
      .filter(m => m.threadId === threadId)
      .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
  }

  async sendMessage(threadId: string, fromRole: UserRole, content: string): Promise<Message> {
    await delay();
    const db = this.getDB();
    const msg: Message = {
      id: uuid(),
      threadId,
      fromRole,
      content,
      createdAt: new Date().toISOString()
    };
    db.messages.push(msg);
    // Update thread timestamp
    const threadIdx = db.threads.findIndex(t => t.id === threadId);
    if (threadIdx >= 0) {
      db.threads[threadIdx] = { ...db.threads[threadIdx], lastMessageAt: msg.createdAt };
    }
    this.saveDB(db);
    return msg;
  }

  // --- Helpers for Reporting ---
  private calculateReport(db: DB, startDate: string, endDate: string): Report {
    const start = new Date(startDate);
    const end = new Date(endDate);

    // 1. Attendance Stats
    const attendances = db.attendance.filter(a => {
      const d = new Date(a.date);
      return d >= start && d <= end;
    });

    const present = attendances.filter(a => a.status === AttendanceStatus.PRESENT).length;
    const absent = attendances.filter(a => a.status === AttendanceStatus.ABSENT).length;
    const late = attendances.filter(a => a.status === AttendanceStatus.LATE).length;
    const excused = attendances.filter(a => a.status === AttendanceStatus.EXCUSED).length;
    const totalAtt = present + absent + late + excused;
    const rate = totalAtt > 0 ? Math.round(((present + excused) / totalAtt) * 100) : 100;

    // 2. Behavior Stats (Top Lists)
    const behaviors = db.behaviors.filter(b => {
      const d = new Date(b.date);
      return d >= start && d <= end;
    });

    const studentMap: Record<string, {name: string, praise: number, warn: number}> = {};
    db.students.forEach(s => studentMap[s.id] = { name: s.name, praise: 0, warn: 0 });

    behaviors.forEach(b => {
        if (studentMap[b.studentId]) {
            if (b.type === BehaviorType.PRAISE) studentMap[b.studentId].praise++;
            else if (b.type === BehaviorType.WARN) studentMap[b.studentId].warn++;
        }
    });

    const topPraised: StudentSummary[] = Object.entries(studentMap)
        .map(([id, val]) => ({ studentId: id, studentName: val.name, count: val.praise }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 5)
        .filter(i => i.count > 0);

    const topWarned: StudentSummary[] = Object.entries(studentMap)
        .map(([id, val]) => ({ studentId: id, studentName: val.name, count: val.warn }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 5)
        .filter(i => i.count > 0);

    // 3. Task Stats
    // Tasks due in this period
    const tasksInPeriod = db.tasks.filter(t => {
        const d = new Date(t.dueDate);
        return d >= start && d <= end;
    });

    const now = new Date();
    
    let totalReplies = 0;
    tasksInPeriod.forEach(t => {
        const replies = db.taskReplies.filter(r => r.taskId === t.id);
        totalReplies += replies.length;
    });
    
    const overdueCount = tasksInPeriod.filter(t => new Date(t.dueDate) < now).length;
    const studentCount = db.students.length;
    const totalExpectedReplies = tasksInPeriod.filter(t => t.requireReply).length * studentCount;
    const responseRate = totalExpectedReplies > 0 ? Math.round((totalReplies / totalExpectedReplies) * 100) : 0;

    return {
      startDate,
      endDate,
      attendance: { rate, present, absent, late, excused },
      behavior: {
        praiseCount: behaviors.filter(b => b.type === BehaviorType.PRAISE).length,
        warnCount: behaviors.filter(b => b.type === BehaviorType.WARN).length,
        topPraised,
        topWarned
      },
      tasks: {
        totalDue: tasksInPeriod.length,
        overdueCount,
        parentResponseCount: totalReplies,
        responseRate
      }
    };
  }

  async reportsWeekly(startDate: string): Promise<Report> {
    await delay();
    const db = this.getDB();
    const start = new Date(startDate);
    const end = new Date(start);
    end.setDate(end.getDate() + 6); // 7 days inclusive
    return this.calculateReport(db, startDate, end.toISOString().split('T')[0]);
  }

  async reportsMonthly(month: number, year: number): Promise<Report> {
    await delay();
    const db = this.getDB();
    const start = new Date(year, month - 1, 1);
    const end = new Date(year, month, 0); // Last day of month
    
    const startStr = `${year}-${month.toString().padStart(2, '0')}-01`;
    const endStr = end.toISOString().split('T')[0];

    return this.calculateReport(db, startStr, endStr);
  }
}