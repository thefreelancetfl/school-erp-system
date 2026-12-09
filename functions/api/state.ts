import { getAuthUser, hashPassword, AuthEnv } from './_auth';

interface Env extends AuthEnv {
  DB: {
    prepare: (query: string) => {
      bind: (...values: unknown[]) => {
        first: <T = unknown>() => Promise<T | null>;
        run: () => Promise<{ success: boolean }>;
      };
      all: <T = unknown>() => Promise<{ results: T[] }>;
    };
  };
}

const JSON_HEADERS = {
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
  'Pragma': 'no-cache',
  'Expires': '0',
};

type AnyRecord = Record<string, unknown>;

function mergeById(existing: AnyRecord[] = [], incoming: AnyRecord[] = []): AnyRecord[] {
  const map = new Map<string, AnyRecord>();
  for (const item of existing) {
    if (item && typeof item.id === 'string') map.set(item.id, item);
  }
  for (const item of incoming) {
    if (item && typeof item.id === 'string') map.set(item.id, item);
  }
  return Array.from(map.values());
}

export const onRequestGet = async (context: { request: Request; env: Env }): Promise<Response> => {
  try {
    const authUser = await getAuthUser(context.request, context.env);
    if (!authUser) {
      return new Response(JSON.stringify({ error: 'Unauthorized: Login required' }), {
        status: 401,
        headers: JSON_HEADERS,
      });
    }

    const row = await context.env.DB
      .prepare('SELECT value, updated_at FROM erp_store WHERE key = ?')
      .bind('main')
      .first<{ value: string; updated_at: string }>();

    if (!row) {
      return new Response(JSON.stringify({ data: null, updated_at: null }), {
        status: 200,
        headers: JSON_HEADERS,
      });
    }

    const parsed = JSON.parse(row.value) as Record<string, unknown>;

    // D1-First Auto-Merge: merge rows from SQL `attendance` table into `teacherAttendance`
    try {
      const attResult = await context.env.DB
        .prepare('SELECT * FROM attendance')
        .all<AnyRecord>();
      if (attResult && Array.isArray(attResult.results) && attResult.results.length > 0) {
        const list = Array.isArray(parsed.teacherAttendance) ? (parsed.teacherAttendance as AnyRecord[]) : [];
        for (const d1Row of attResult.results) {
          const idx = list.findIndex(
            a => a.id === d1Row.id || (a.teacher_id === d1Row.teacher_id && a.date === d1Row.date)
          );
          if (idx !== -1) {
            list[idx] = d1Row;
          } else {
            list.push(d1Row);
          }
        }
        parsed.teacherAttendance = list;
      }
    } catch {
      // Ignore if attendance table is empty
    }

    // Never expose password_hash over API
    const allUsers = Array.isArray(parsed.users) ? (parsed.users as AnyRecord[]) : [];
    const safeUsers = allUsers.map(u => ({ ...u, password_hash: '***' }));

    // Role-based data filtering (RBAC)
    if (authUser.role === 'STUDENT') {
      const studentUsers = safeUsers.filter(
        u => u.id === authUser.id || u.role === 'TEACHER' || u.role === 'ADMIN'
      ).map(u => (u.id === authUser.id ? u : { id: u.id, username: u.username, role: u.role, full_name: u.full_name, is_active: u.is_active }));

      const profiles = (parsed.studentsProfile || {}) as Record<string, unknown>;
      const ownProfile = profiles[authUser.id] ? { [authUser.id]: profiles[authUser.id] } : {};

      const filterByStudent = (arr: unknown) =>
        Array.isArray(arr) ? (arr as AnyRecord[]).filter(x => x.student_id === authUser.id) : [];

      const notices = Array.isArray(parsed.homeworkNotices)
        ? (parsed.homeworkNotices as AnyRecord[]).filter(
            n => n.type === 'NOTICE' && (!n.target_audience || n.target_audience === 'ALL' || n.target_audience === 'PARENTS')
          )
        : [];

      return new Response(
        JSON.stringify({
          data: {
            ...parsed,
            users: studentUsers,
            teachersProfile: {},
            studentsProfile: ownProfile,
            teacherAttendance: [],
            teacherLeaves: [],
            substitutionLogs: [],
            feePayments: filterByStudent(parsed.feePayments),
            studentAttendance: filterByStudent(parsed.studentAttendance),
            examMarks: filterByStudent(parsed.examMarks),
            examRemarks: filterByStudent(parsed.examRemarks),
            studentRemarks: filterByStudent(parsed.studentRemarks),
            homeworkNotices: notices,
          },
          updated_at: row.updated_at,
        }),
        { status: 200, headers: JSON_HEADERS }
      );
    }

    if (authUser.role === 'TEACHER') {
      const tProfiles = (parsed.teachersProfile || {}) as Record<string, unknown>;
      const ownTeacherProfile = tProfiles[authUser.id] ? { [authUser.id]: tProfiles[authUser.id] } : {};
      const ownAtt = Array.isArray(parsed.teacherAttendance)
        ? (parsed.teacherAttendance as AnyRecord[]).filter(a => a.teacher_id === authUser.id)
        : [];
      const ownLeaves = Array.isArray(parsed.teacherLeaves)
        ? (parsed.teacherLeaves as AnyRecord[]).filter(l => l.teacher_id === authUser.id)
        : [];

      return new Response(
        JSON.stringify({
          data: {
            ...parsed,
            users: safeUsers,
            teachersProfile: ownTeacherProfile,
            teacherAttendance: ownAtt,
            teacherLeaves: ownLeaves,
          },
          updated_at: row.updated_at,
        }),
        { status: 200, headers: JSON_HEADERS }
      );
    }

    // ADMIN and ACCOUNTANT
    return new Response(
      JSON.stringify({
        data: {
          ...parsed,
          users: safeUsers,
        },
        updated_at: row.updated_at,
      }),
      { status: 200, headers: JSON_HEADERS }
    );
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Database read failed';
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: JSON_HEADERS,
    });
  }
};

export const onRequestPut = async (context: { request: Request; env: Env }): Promise<Response> => {
  try {
    const authUser = await getAuthUser(context.request, context.env);
    if (!authUser) {
      return new Response(JSON.stringify({ error: 'Unauthorized: Login required' }), {
        status: 401,
        headers: JSON_HEADERS,
      });
    }

    const body = (await context.request.json()) as {
      data?: Record<string, unknown>;
      deleted?: { feeStructures?: string[]; substitutionLogs?: string[]; studentRemarks?: string[] };
    };
    if (!body || !body.data) {
      return new Response(JSON.stringify({ error: 'Missing data payload' }), {
        status: 400,
        headers: JSON_HEADERS,
      });
    }

    const existingRow = await context.env.DB
      .prepare('SELECT value FROM erp_store WHERE key = ?')
      .bind('main')
      .first<{ value: string }>();

    const current = existingRow ? (JSON.parse(existingRow.value) as Record<string, unknown>) : {};
    const incoming = body.data;
    const deleted = body.deleted || {};
    const updatedAt = new Date().toISOString();

    // Seed initial state only if DB is completely empty and caller is ADMIN
    if (!existingRow) {
      if (authUser.role !== 'ADMIN') {
        return new Response(JSON.stringify({ error: 'Forbidden' }), { status: 403, headers: JSON_HEADERS });
      }
      await context.env.DB
        .prepare('INSERT INTO erp_store (key, value, updated_at) VALUES (?, ?, ?)')
        .bind('main', JSON.stringify(incoming), updatedAt)
        .run();
      return new Response(JSON.stringify({ ok: true, updated_at: updatedAt }), { status: 200, headers: JSON_HEADERS });
    }

    // Role-based row-level merge so concurrent users never overwrite each other's modules
    const next: Record<string, unknown> = { ...current };

    if (authUser.role === 'STUDENT') {
      const existingPayments = Array.isArray(current.feePayments) ? (current.feePayments as AnyRecord[]) : [];
      const incomingPayments = Array.isArray(incoming.feePayments) ? (incoming.feePayments as AnyRecord[]) : [];
      const safeNewPending = incomingPayments.filter(
        p => p.student_id === authUser.id && p.status === 'PENDING'
      );
      next.feePayments = mergeById(existingPayments, safeNewPending);
    } else if (authUser.role === 'TEACHER') {
      const allClasses = Array.isArray(current.classes) ? (current.classes as AnyRecord[]) : [];
      const assignedClassIds = new Set(
        allClasses.filter(c => c.class_teacher_id === authUser.id).map(c => c.id as string)
      );
      const tProfiles = (current.teachersProfile || {}) as Record<string, { permissions_json?: { can_mark_attendance?: boolean; can_enter_marks?: boolean } }>;
      const tPerms = tProfiles[authUser.id]?.permissions_json;

      if (Array.isArray(incoming.studentAttendance) && (tPerms?.can_mark_attendance !== false)) {
        const allowedAtt = (incoming.studentAttendance as AnyRecord[]).filter(
          a => assignedClassIds.size === 0 || assignedClassIds.has(String(a.class_id))
        );
        next.studentAttendance = mergeById(current.studentAttendance as AnyRecord[], allowedAtt);
      }
      if (Array.isArray(incoming.examMarks) && (tPerms?.can_enter_marks !== false)) {
        next.examMarks = mergeById(current.examMarks as AnyRecord[], incoming.examMarks as AnyRecord[]);
      }
      if (Array.isArray(incoming.examRemarks) && (tPerms?.can_enter_marks !== false)) {
        next.examRemarks = mergeById(current.examRemarks as AnyRecord[], incoming.examRemarks as AnyRecord[]);
      }
      if (Array.isArray(incoming.studentRemarks)) {
        const ownRemarks = (incoming.studentRemarks as AnyRecord[]).filter(r => r.teacher_id === authUser.id);
        let merged = mergeById(current.studentRemarks as AnyRecord[], ownRemarks);
        if (deleted.studentRemarks?.length) {
          merged = merged.filter(r => !deleted.studentRemarks!.includes(String(r.id)));
        }
        next.studentRemarks = merged;
      }
      if (Array.isArray(incoming.teacherLeaves)) {
        const ownLeaves = (incoming.teacherLeaves as AnyRecord[]).filter(l => l.teacher_id === authUser.id);
        next.teacherLeaves = mergeById(current.teacherLeaves as AnyRecord[], ownLeaves);
      }
      if (Array.isArray(incoming.feePayments)) {
        const teacherPending = (incoming.feePayments as AnyRecord[]).filter(
          p => p.submitted_by_role === 'TEACHER' && p.status === 'PENDING'
        );
        next.feePayments = mergeById(current.feePayments as AnyRecord[], teacherPending);
      }
    } else if (authUser.role === 'ACCOUNTANT') {
      if (Array.isArray(incoming.feePayments)) {
        next.feePayments = mergeById(current.feePayments as AnyRecord[], incoming.feePayments as AnyRecord[]);
      }
      if (Array.isArray(incoming.feeStructures)) {
        let mergedFs = mergeById(current.feeStructures as AnyRecord[], incoming.feeStructures as AnyRecord[]);
        if (deleted.feeStructures?.length) {
          mergedFs = mergedFs.filter(f => !deleted.feeStructures!.includes(String(f.id)));
        }
        next.feeStructures = mergedFs;
      }
      if (incoming.studentsProfile) {
        next.studentsProfile = { ...(current.studentsProfile as AnyRecord), ...(incoming.studentsProfile as AnyRecord) };
      }
      if (Array.isArray(incoming.sessions)) {
        next.sessions = mergeById(current.sessions as AnyRecord[], incoming.sessions as AnyRecord[]);
      }
      if (incoming.settings && current.settings) {
        const incSet = incoming.settings as AnyRecord;
        next.settings = { ...(current.settings as AnyRecord), active_session_id: incSet.active_session_id };
      }
    } else if (authUser.role === 'ADMIN') {
      // Preserve concurrent writes from Teachers/Students using row-level mergeById on shared collections
      const curUsers = Array.isArray(current.users) ? (current.users as AnyRecord[]) : [];
      const incUsers = Array.isArray(incoming.users) ? (incoming.users as AnyRecord[]) : curUsers;
      const mergedUsers = await Promise.all(
        incUsers.map(async u => {
          const existingUser = curUsers.find(cu => cu.id === u.id);
          if (u.password_hash === '***' && existingUser) {
            return { ...u, password_hash: existingUser.password_hash };
          }
          if (typeof u.password_hash === 'string' && !u.password_hash.startsWith('pbkdf2:') && u.password_hash !== '***') {
            return { ...u, password_hash: await hashPassword(u.password_hash) };
          }
          return u;
        })
      );

      if (incoming.settings) next.settings = incoming.settings;
      if (Array.isArray(incoming.sessions)) next.sessions = mergeById(current.sessions as AnyRecord[], incoming.sessions as AnyRecord[]);
      next.users = mergedUsers;
      if (incoming.teachersProfile) next.teachersProfile = { ...(current.teachersProfile as AnyRecord), ...(incoming.teachersProfile as AnyRecord) };
      if (Array.isArray(incoming.classes)) next.classes = mergeById(current.classes as AnyRecord[], incoming.classes as AnyRecord[]);
      if (incoming.studentsProfile) next.studentsProfile = { ...(current.studentsProfile as AnyRecord), ...(incoming.studentsProfile as AnyRecord) };
      if (Array.isArray(incoming.feePayments)) next.feePayments = mergeById(current.feePayments as AnyRecord[], incoming.feePayments as AnyRecord[]);
      if (Array.isArray(incoming.feeStructures)) {
        let mergedFs = mergeById(current.feeStructures as AnyRecord[], incoming.feeStructures as AnyRecord[]);
        if (deleted.feeStructures?.length) mergedFs = mergedFs.filter(f => !deleted.feeStructures!.includes(String(f.id)));
        next.feeStructures = mergedFs;
      }
      if (Array.isArray(incoming.teacherLeaves)) next.teacherLeaves = mergeById(current.teacherLeaves as AnyRecord[], incoming.teacherLeaves as AnyRecord[]);
      if (Array.isArray(incoming.substitutionLogs)) {
        let mergedSubs = mergeById(current.substitutionLogs as AnyRecord[], incoming.substitutionLogs as AnyRecord[]);
        if (deleted.substitutionLogs?.length) mergedSubs = mergedSubs.filter(s => !deleted.substitutionLogs!.includes(String(s.id)));
        next.substitutionLogs = mergedSubs;
      }
      if (Array.isArray(incoming.homeworkNotices)) next.homeworkNotices = mergeById(current.homeworkNotices as AnyRecord[], incoming.homeworkNotices as AnyRecord[]);
      // Preserve concurrent teacher studentAttendance / examMarks / studentRemarks
      if (Array.isArray(incoming.studentAttendance)) next.studentAttendance = mergeById(current.studentAttendance as AnyRecord[], incoming.studentAttendance as AnyRecord[]);
      if (Array.isArray(incoming.examMarks)) next.examMarks = mergeById(current.examMarks as AnyRecord[], incoming.examMarks as AnyRecord[]);
      if (Array.isArray(incoming.examRemarks)) next.examRemarks = mergeById(current.examRemarks as AnyRecord[], incoming.examRemarks as AnyRecord[]);
      if (Array.isArray(incoming.studentRemarks)) next.studentRemarks = mergeById(current.studentRemarks as AnyRecord[], incoming.studentRemarks as AnyRecord[]);
    }

    await context.env.DB
      .prepare('UPDATE erp_store SET value = ?, updated_at = ? WHERE key = ?')
      .bind(JSON.stringify(next), updatedAt, 'main')
      .run();

    return new Response(JSON.stringify({ ok: true, updated_at: updatedAt }), {
      status: 200,
      headers: JSON_HEADERS,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Database write failed';
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: JSON_HEADERS,
    });
  }
};
