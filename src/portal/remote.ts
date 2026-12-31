import { supabase, throwIf } from '../lib/supabase';
import type { PdfGroup } from './library';
import type { Homework, HomeworkState, Module, PortalData, QuizQuestion, Recording, Student, WeeklyClass } from './portalData';

const num = (value: unknown) => Number(value ?? 0);
const ms = (value: string | null | undefined) => (value ? Date.parse(value) : 0);
const day = (value: string | null | undefined) => value ?? '';

async function rows<T>(query: PromiseLike<{ data: T[] | null; error: { message: string } | null }>) {
  const { data, error } = await query;
  throwIf(error);
  return data ?? [];
}

export async function fetchPortalData(): Promise<PortalData> {
  const [
    settings, students, access, modules, lessons, pdfs, progress, classes,
    groups, items, homework, states, quiz, attempts, recordings, attendance, scores, messages,
  ] = await Promise.all([
    rows(supabase.from('portal_settings').select('announcement').eq('id', 1)),
    rows(supabase.from('students').select('*').order('name')),
    rows(supabase.from('student_access').select('student_id, access_code')),
    rows(supabase.from('modules').select('*').order('sort_order')),
    rows(supabase.from('lessons').select('*').order('sort_order')),
    rows(supabase.from('module_pdfs').select('*').order('sort_order')),
    rows(supabase.from('lesson_progress').select('student_id, lesson_id')),
    rows(supabase.from('weekly_classes').select('*')),
    rows(supabase.from('library_groups').select('*').order('sort_order')),
    rows(supabase.from('library_items').select('*').order('sort_order')),
    rows(supabase.from('homework').select('*').order('created_at', { ascending: false })),
    rows(supabase.from('homework_states').select('*')),
    rows(supabase.from('quiz_questions').select('*').order('sort_order')),
    rows(supabase.from('quiz_attempts').select('*')),
    rows(supabase.from('recordings').select('*').order('sort_order')),
    rows(supabase.from('attendance').select('*')),
    rows(supabase.from('test_scores').select('*')),
    rows(supabase.from('messages').select('*').order('sent_at')),
  ]);

  const codes = new Map(access.map((row) => [row.student_id as string, row.access_code as string]));
  const library = (kind: 'tests' | 'notes'): PdfGroup[] =>
    groups.filter((group) => group.kind === kind).map((group) => ({
      id: group.id,
      title: group.title,
      intro: group.intro,
      items: items.filter((item) => item.group_id === group.id).map((item) => ({ title: item.title, detail: item.detail, file: item.file })),
    }));

  return {
    version: 1,
    announcement: settings[0]?.announcement ?? '',
    modules: modules.map((mod) => ({
      id: mod.id,
      title: mod.title,
      lessons: lessons.filter((lesson) => lesson.module_id === mod.id).map((lesson) => ({ id: lesson.id, title: lesson.title })),
      pdfs: pdfs.filter((pdf) => pdf.module_id === mod.id).map((pdf) => ({ title: pdf.title, detail: pdf.detail, file: pdf.file })),
    })),
    schedule: classes.map((row) => ({
      id: row.id, day: row.day, time: row.time, minutes: row.minutes, title: row.title, short: row.short, link: row.link, studentIds: row.student_ids ?? [],
    })),
    tests: library('tests'),
    notes: library('notes'),
    homework: homework.map((row) => ({
      id: row.id, title: row.title, due: day(row.due), instructions: row.instructions, outOf: row.out_of, worksheet: row.worksheet ?? undefined, studentIds: row.student_ids ?? [],
    })),
    quiz: quiz.map((row) => ({ id: row.id, prompt: row.prompt, options: row.options ?? [], answer: row.answer, hint: row.hint })),
    recordings: recordings.map((row) => ({ id: row.id, title: row.title, topic: row.topic, length: row.length, link: row.link })),
    students: students.map((row) => {
      const homeworkMap: Record<string, HomeworkState> = {};
      for (const state of states.filter((item) => item.student_id === row.id)) {
        homeworkMap[state.homework_id] = {
          status: state.status,
          note: state.note,
          feedback: state.feedback,
          score: state.score === null || state.score === undefined ? null : num(state.score),
          at: ms(state.submitted_at) || ms(state.updated_at),
        };
      }
      const attempt = attempts.find((item) => item.student_id === row.id);
      return {
        id: row.id,
        name: row.name,
        email: row.email,
        code: codes.get(row.id) ?? '',
        phone: row.phone,
        course: row.course,
        year: row.year,
        active: row.active,
        lessonsDone: progress.filter((item) => item.student_id === row.id).map((item) => item.lesson_id),
        attendance: attendance.filter((item) => item.student_id === row.id).map((item) => ({ id: item.id, date: item.class_date, topic: item.topic, status: item.status })),
        scores: scores.filter((item) => item.student_id === row.id).map((item) => ({ id: item.id, label: item.label, score: num(item.score), outOf: num(item.out_of) })),
        quiz: attempt ? { score: attempt.score, total: attempt.total, answers: attempt.answers ?? {}, at: ms(attempt.taken_at) } : null,
        homework: homeworkMap,
        messages: messages.filter((item) => item.student_id === row.id).map((item) => ({ id: item.id, from: item.sender, text: item.body, at: ms(item.sent_at), read: item.read })),
        pace: row.pace,
        parentNote: row.parent_note,
      } satisfies Student;
    }),
  };
}

async function syncIds(table: string, ids: string[], id = 'id') {
  const existing = await rows(supabase.from(table).select(id));
  const keep = new Set(ids);
  const remove = existing.map((row) => row[id as keyof typeof row] as string).filter((value) => !keep.has(value));
  if (remove.length) throwIf((await supabase.from(table).delete().in(id, remove)).error);
}

async function saveLogin(student: Student, password: string) {
  const { error } = await supabase.rpc('teacher_save_student_login', {
    p_student_id: student.id,
    p_email: student.email,
    p_password: password,
    p_name: student.name,
    p_active: student.active,
  });
  if (error) throw new Error(error.message.includes('Could not find the function') || error.message.includes('schema cache')
    ? 'Run supabase/portal-logins.sql in the Supabase SQL editor, then add the student again.'
    : error.message);
}

async function saveStudent(student: Student, previous?: Student) {
  throwIf((await supabase.from('students').upsert({
    id: student.id,
    name: student.name,
    email: student.email.trim().toLowerCase(),
    phone: student.phone,
    course: student.course,
    year: student.year,
    active: student.active,
    pace: student.pace,
    parent_note: student.parentNote,
  })).error);
  throwIf((await supabase.from('student_access').upsert({ student_id: student.id, access_code: student.code })).error);

  const loginChanged = !previous || previous.email !== student.email || previous.code !== student.code || previous.name !== student.name || previous.active !== student.active;
  // Send a password only for a new login or an admin reset. An empty value leaves
  // the auth password alone, so a later name edit cannot undo a student's own reset.
  const password = !previous || previous.code !== student.code ? student.code : '';
  if (loginChanged) await saveLogin(student, password);

  const done = new Set(student.lessonsDone);
  const before = new Set(previous?.lessonsDone ?? []);
  const added = student.lessonsDone.filter((id) => !before.has(id));
  const removed = [...before].filter((id) => !done.has(id));
  if (added.length) throwIf((await supabase.from('lesson_progress').upsert(added.map((lesson_id) => ({ student_id: student.id, lesson_id })))).error);
  if (removed.length) throwIf((await supabase.from('lesson_progress').delete().eq('student_id', student.id).in('lesson_id', removed)).error);

  const keepAttendance = new Set(student.attendance.map((row) => row.id));
  const oldAttendance = await rows(supabase.from('attendance').select('id').eq('student_id', student.id));
  const dropAttendance = oldAttendance.map((row) => row.id as string).filter((id) => !keepAttendance.has(id));
  if (dropAttendance.length) throwIf((await supabase.from('attendance').delete().in('id', dropAttendance)).error);
  if (student.attendance.length) {
    throwIf((await supabase.from('attendance').upsert(student.attendance.map((row) => ({
      id: row.id, student_id: student.id, class_date: row.date, topic: row.topic, status: row.status,
    })))).error);
  }

  const scoreIds = student.scores.map((row) => row.id);
  const oldScores = await rows(supabase.from('test_scores').select('id').eq('student_id', student.id));
  const dropScores = oldScores.map((row) => row.id as string).filter((id) => !scoreIds.includes(id));
  if (dropScores.length) throwIf((await supabase.from('test_scores').delete().in('id', dropScores)).error);
  if (student.scores.length) {
    throwIf((await supabase.from('test_scores').upsert(student.scores.map((row) => ({
      id: row.id, student_id: student.id, label: row.label, score: row.score, out_of: row.outOf,
    })))).error);
  }

  for (const [homeworkId, state] of Object.entries(student.homework)) {
    throwIf((await supabase.from('homework_states').upsert({
      student_id: student.id,
      homework_id: homeworkId,
      status: state.status,
      note: state.note,
      feedback: state.feedback,
      score: state.score,
      submitted_at: state.at ? new Date(state.at).toISOString() : null,
    })).error);
  }
  const keptHomework = new Set(Object.keys(student.homework));
  const oldHomework = Object.keys(previous?.homework ?? {}).filter((id) => !keptHomework.has(id));
  if (oldHomework.length) throwIf((await supabase.from('homework_states').delete().eq('student_id', student.id).in('homework_id', oldHomework)).error);

  if (student.quiz) {
    throwIf((await supabase.from('quiz_attempts').upsert({
      student_id: student.id,
      score: student.quiz.score,
      total: student.quiz.total,
      answers: student.quiz.answers,
      taken_at: new Date(student.quiz.at || Date.now()).toISOString(),
    })).error);
  } else if (previous?.quiz) {
    throwIf((await supabase.from('quiz_attempts').delete().eq('student_id', student.id)).error);
  }

  const messageIds = new Set(student.messages.map((message) => message.id));
  const oldMessages = (previous?.messages ?? []).filter((message) => !messageIds.has(message.id)).map((message) => message.id);
  if (oldMessages.length) throwIf((await supabase.from('messages').delete().in('id', oldMessages)).error);
  if (student.messages.length) {
    throwIf((await supabase.from('messages').upsert(student.messages.map((message) => ({
      id: message.id,
      student_id: student.id,
      sender: message.from,
      body: message.text,
      sent_at: new Date(message.at).toISOString(),
      read: message.read,
    })))).error);
  }
}

async function saveModules(modules: Module[]) {
  throwIf((await supabase.from('modules').upsert(modules.map((mod, index) => ({ id: mod.id, title: mod.title, sort_order: index + 1 })))).error);
  const lessonRows = modules.flatMap((mod) => mod.lessons.map((lesson, index) => ({ id: lesson.id, module_id: mod.id, title: lesson.title, sort_order: index + 1 })));
  if (lessonRows.length) throwIf((await supabase.from('lessons').upsert(lessonRows)).error);
  await syncIds('lessons', lessonRows.map((row) => row.id));
  await syncIds('modules', modules.map((mod) => mod.id));
  throwIf((await supabase.from('module_pdfs').delete().neq('module_id', '')).error);
  const pdfRows = modules.flatMap((mod) => mod.pdfs.map((pdf, index) => ({ module_id: mod.id, title: pdf.title, detail: pdf.detail, file: pdf.file, sort_order: index + 1 })));
  if (pdfRows.length) throwIf((await supabase.from('module_pdfs').insert(pdfRows)).error);
}

async function saveLibrary(kind: 'tests' | 'notes', groups: PdfGroup[]) {
  const existing = await rows(supabase.from('library_groups').select('id').eq('kind', kind));
  const keep = new Set(groups.map((group) => group.id));
  const remove = existing.map((row) => row.id as string).filter((id) => !keep.has(id));
  if (remove.length) throwIf((await supabase.from('library_groups').delete().in('id', remove)).error);
  if (groups.length) {
    throwIf((await supabase.from('library_groups').upsert(groups.map((group, index) => ({
      id: group.id, kind, title: group.title, intro: group.intro, sort_order: index + 1,
    })))).error);
  }
  for (const group of groups) {
    throwIf((await supabase.from('library_items').delete().eq('group_id', group.id)).error);
    if (group.items.length) {
      throwIf((await supabase.from('library_items').insert(group.items.map((item, index) => ({
        group_id: group.id, title: item.title, detail: item.detail, file: item.file, sort_order: index + 1,
      })))).error);
    }
  }
}

async function saveHomework(list: Homework[]) {
  if (list.length) {
    throwIf((await supabase.from('homework').upsert(list.map((item) => ({
      id: item.id,
      title: item.title,
      due: item.due || null,
      instructions: item.instructions,
      out_of: item.outOf,
      worksheet: item.worksheet ?? null,
      student_ids: item.studentIds,
    })))).error);
  }
  await syncIds('homework', list.map((item) => item.id));
}

async function saveStudentSelf(student: Student, previous: Student) {
  const done = new Set(student.lessonsDone);
  const before = new Set(previous.lessonsDone);
  const added = student.lessonsDone.filter((id) => !before.has(id));
  const removed = [...before].filter((id) => !done.has(id));
  if (added.length) throwIf((await supabase.from('lesson_progress').upsert(added.map((lesson_id) => ({ student_id: student.id, lesson_id })))).error);
  if (removed.length) throwIf((await supabase.from('lesson_progress').delete().eq('student_id', student.id).in('lesson_id', removed)).error);

  for (const [homeworkId, state] of Object.entries(student.homework)) {
    const old = previous.homework[homeworkId];
    if (old && old.status === state.status && old.note === state.note) continue;
    throwIf((await supabase.from('homework_states').upsert({
      student_id: student.id,
      homework_id: homeworkId,
      status: state.status,
      note: state.note,
      feedback: state.feedback,
      score: state.score,
      submitted_at: state.at ? new Date(state.at).toISOString() : null,
    })).error);
  }

  if (student.quiz && !previous.quiz) {
    throwIf((await supabase.from('quiz_attempts').insert({
      student_id: student.id,
      score: student.quiz.score,
      total: student.quiz.total,
      answers: student.quiz.answers,
      taken_at: new Date(student.quiz.at || Date.now()).toISOString(),
    })).error);
  }

  const previousIds = new Set(previous.messages.map((message) => message.id));
  const addedMessages = student.messages.filter((message) => !previousIds.has(message.id));
  if (addedMessages.length) {
    throwIf((await supabase.from('messages').insert(addedMessages.map((message) => ({
      id: message.id,
      student_id: student.id,
      sender: 'student',
      body: message.text,
      sent_at: new Date(message.at).toISOString(),
      read: message.read,
    })))).error);
  }
  const readIds = student.messages.filter((message) => message.from === 'teacher' && message.read && previous.messages.some((old) => old.id === message.id && !old.read)).map((message) => message.id);
  if (readIds.length) throwIf((await supabase.from('messages').update({ read: true }).in('id', readIds)).error);
}

export async function persistPortal(previous: PortalData, next: PortalData, role: 'teacher' | 'student') {
  if (role === 'student') {
    const student = next.students[0];
    const before = previous.students.find((item) => item.id === student?.id) ?? previous.students[0];
    if (student && before) await saveStudentSelf(student, before);
    return;
  }

  if (previous.announcement !== next.announcement) {
    throwIf((await supabase.from('portal_settings').upsert({ id: 1, announcement: next.announcement })).error);
  }
  if (JSON.stringify(previous.modules) !== JSON.stringify(next.modules)) await saveModules(next.modules);
  if (JSON.stringify(previous.schedule) !== JSON.stringify(next.schedule)) {
    if (next.schedule.length) {
      throwIf((await supabase.from('weekly_classes').upsert(next.schedule.map((item: WeeklyClass) => ({
        id: item.id, day: item.day, time: item.time, minutes: item.minutes, title: item.title, short: item.short, link: item.link, student_ids: item.studentIds,
      })))).error);
    }
    await syncIds('weekly_classes', next.schedule.map((item) => item.id));
  }
  if (JSON.stringify(previous.tests) !== JSON.stringify(next.tests)) await saveLibrary('tests', next.tests);
  if (JSON.stringify(previous.notes) !== JSON.stringify(next.notes)) await saveLibrary('notes', next.notes);
  if (JSON.stringify(previous.homework) !== JSON.stringify(next.homework)) await saveHomework(next.homework);
  if (JSON.stringify(previous.quiz) !== JSON.stringify(next.quiz)) {
    if (next.quiz.length) {
      throwIf((await supabase.from('quiz_questions').upsert(next.quiz.map((item: QuizQuestion, index) => ({
        id: item.id, prompt: item.prompt, options: item.options, answer: item.answer, hint: item.hint, sort_order: index + 1,
      })))).error);
    }
    await syncIds('quiz_questions', next.quiz.map((item) => item.id));
  }
  if (JSON.stringify(previous.recordings) !== JSON.stringify(next.recordings)) {
    if (next.recordings.length) {
      throwIf((await supabase.from('recordings').upsert(next.recordings.map((item: Recording, index) => ({
        id: item.id, title: item.title, topic: item.topic, length: item.length, link: item.link, sort_order: index + 1,
      })))).error);
    }
    await syncIds('recordings', next.recordings.map((item) => item.id));
  }

  const previousStudents = new Map(previous.students.map((student) => [student.id, student]));
  const nextIds = new Set(next.students.map((student) => student.id));
  for (const student of previous.students.filter((item) => !nextIds.has(item.id))) {
    const removed = await supabase.rpc('teacher_remove_student_login', { p_student_id: student.id });
    if (removed.error && !removed.error.message.includes('Could not find the function') && !removed.error.message.includes('schema cache')) throw new Error(removed.error.message);
    throwIf((await supabase.from('students').delete().eq('id', student.id)).error);
  }
  for (const student of next.students) {
    const before = previousStudents.get(student.id);
    if (!before || JSON.stringify(before) !== JSON.stringify(student)) await saveStudent(student, before);
  }
}

export async function saveBooking(input: {
  name: string; email: string; curriculum: string; preferredDay: string; preferredSlot: string; timeZone: string; notes: string; plan: string;
}) {
  throwIf((await supabase.from('bookings').insert({
    name: input.name,
    email: input.email,
    curriculum: input.curriculum,
    preferred_day: input.preferredDay,
    preferred_slot: input.preferredSlot,
    time_zone: input.timeZone,
    notes: input.notes,
    plan: input.plan,
  })).error);
}
