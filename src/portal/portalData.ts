import { noteGroups, testGroups, type PdfItem } from './library';

/** Starting data for the portal. Everything here can be changed from the admin dashboard. */

export const DEMO_EMAIL = 'student@demo.hamza';
export const DEMO_CODE = 'demo123';

export type Module = { id: string; title: string; lessons: { id: string; title: string }[]; pdfs: PdfItem[] };

/** Repeats every week. day: 0 = Sunday to 6 = Saturday. time is GMT. Empty studentIds means everyone. */
export type WeeklyClass = {
  id: string;
  day: number;
  time: string;
  minutes: number;
  title: string;
  short: string;
  link: string;
  studentIds: string[];
};

export type Homework = {
  id: string;
  title: string;
  /** YYYY-MM-DD, or empty for no due date */
  due: string;
  instructions: string;
  outOf: number;
  /** File from /public/pdfs. Worksheets uploaded by the admin live in fileStore under homework:<id>. */
  worksheet?: string;
  studentIds: string[];
};

export type HomeworkState = {
  status: 'due' | 'submitted' | 'marked';
  note: string;
  feedback: string;
  score: number | null;
  at: number;
};

export type Message = { id: string; from: 'student' | 'teacher'; text: string; at: number; read: boolean };
export type AttendanceStatus = 'Present' | 'Late' | 'Absent';
export type AttendanceRow = { id: string; date: string; topic: string; status: AttendanceStatus };
export type TestScore = { id: string; label: string; score: number; outOf: number };
export type QuizQuestion = { id: string; prompt: string; options: string[]; answer: number; hint: string };
export type Recording = { id: string; title: string; topic: string; length: string; link: string };

export type Student = {
  id: string;
  name: string;
  email: string;
  code: string;
  phone: string;
  course: string;
  year: string;
  active: boolean;
  lessonsDone: string[];
  attendance: AttendanceRow[];
  scores: TestScore[];
  quiz: { score: number; total: number; answers: Record<string, number>; at: number } | null;
  homework: Record<string, HomeworkState>;
  messages: Message[];
  pace: string;
  parentNote: string;
};

export type PortalData = {
  version: 1;
  announcement: string;
  students: Student[];
  modules: Module[];
  schedule: WeeklyClass[];
  tests: typeof testGroups;
  notes: typeof noteGroups;
  homework: Homework[];
  quiz: QuizQuestion[];
  recordings: Recording[];
};

const day = (offset: number) => new Date(Date.now() + offset * 86_400_000).toISOString().slice(0, 10);
const past = (days: number, topic: string, status: AttendanceStatus, i: number): AttendanceRow => ({ id: `a${i}`, date: day(-days), topic, status });
const scores = (list: number[]): TestScore[] => list.map((score, i) => ({ id: `t${i + 1}`, label: `Week ${i + 1}`, score, outOf: 20 }));
const pdfsFor = (notes: string, worked: string, test: string): PdfItem[] => [
  { title: 'Smart notes', detail: 'One-page summary', file: `smart-notes-${notes}.pdf` },
  { title: 'Worked solutions', detail: 'Annotated line by line', file: `worked-solutions-${worked}.pdf` },
  { title: 'Topic test', detail: '20 marks, 25 minutes', file: `weekly-test-${test}.pdf` },
];

export function startingData(): PortalData {
  const now = Date.now();
  const hour = 3_600_000;
  return {
    version: 1,
    announcement: '',
    modules: [
      {
        id: 'quad',
        title: 'Quadratics & Discriminant',
        lessons: [
          { id: 'quad-1', title: 'Completing the square' },
          { id: 'quad-2', title: 'Discriminant conditions' },
          { id: 'quad-3', title: 'Quadratic inequalities' },
        ],
        pdfs: pdfsFor('quadratics', 'quadratics', '1-quadratics'),
      },
      {
        id: 'coord',
        title: 'Coordinate Geometry & Circles',
        lessons: [
          { id: 'coord-1', title: 'Equation of a circle' },
          { id: 'coord-2', title: 'Tangents and normals' },
          { id: 'coord-3', title: 'Intersection of line and circle' },
        ],
        pdfs: pdfsFor('coordinate-geometry', 'circles', '2-circles'),
      },
      {
        id: 'diff',
        title: 'Differentiation & Tangents',
        lessons: [
          { id: 'diff-1', title: 'First principles reminder' },
          { id: 'diff-2', title: 'Stationary points' },
          { id: 'diff-3', title: 'Optimisation problems' },
          { id: 'diff-4', title: 'Second derivative test' },
        ],
        pdfs: pdfsFor('differentiation', 'differentiation', '3-differentiation'),
      },
    ],
    schedule: [
      { id: 'tue', day: 2, time: '18:00', minutes: 60, title: 'Pure 1: new topic and guided examples', short: 'New topic', link: '', studentIds: [] },
      { id: 'thu', day: 4, time: '18:00', minutes: 60, title: 'Stationary Points & Second Derivative Test', short: 'Problem solving', link: '', studentIds: [] },
      { id: 'sat', day: 6, time: '16:30', minutes: 60, title: 'Circle Equations Past-Paper Clinic', short: 'Past papers', link: '', studentIds: [] },
    ],
    tests: structuredClone(testGroups),
    notes: structuredClone(noteGroups),
    homework: [
      { id: 'hw-1', title: 'P1 Worksheet: Tangents to y = x² − 4x + 1', due: day(4), instructions: 'Show the gradient before you write the line.', outOf: 20, worksheet: 'homework-tangents.pdf', studentIds: [] },
      { id: 'hw-2', title: 'Annotated circle theorem set', due: day(-6), instructions: '', outOf: 10, studentIds: ['aisha', 'omar'] },
    ],
    quiz: [
      { id: 'q1', prompt: 'The discriminant of 2x² − 7x + 3 = 0 is', options: ['1', '25', '49', '−25'], answer: 1, hint: 'b² − 4ac = 49 − 24.' },
      { id: 'q2', prompt: 'If y = x² − 6x + 11, the minimum point is', options: ['(3, 11)', '(3, 2)', '(−3, 2)', '(6, 11)'], answer: 1, hint: 'Complete the square: (x − 3)² + 2.' },
      { id: 'q3', prompt: 'A method mark M1 is awarded for', options: ['The final answer only', 'A correct method step, even if later arithmetic slips', 'Neat handwriting', 'Using a calculator'], answer: 1, hint: 'M1 credits the method, A1 credits accuracy.' },
      { id: 'q4', prompt: 'The gradient of the normal is', options: ['The same as the tangent', 'The negative reciprocal of the tangent gradient', 'Always 1', 'The reciprocal only'], answer: 1, hint: 'Normal gradient = −1 / tangent gradient.' },
      { id: 'q5', prompt: 'For Digital SAT Module 2, Desmos is most useful when', options: ['You skip reading the question', 'A graph or intersection can confirm a solution quickly', 'The question asks for a proof', 'You want to avoid checking units'], answer: 1, hint: 'Use the graph as a check, then write the algebra if the item needs it.' },
    ],
    recordings: [
      { id: 'r1', title: 'Chain Rule Workshop', topic: 'Pure 1', length: '52 min', link: '' },
      { id: 'r2', title: 'M1 / A1 Method Marks on Quadratics', topic: 'Exam technique', length: '41 min', link: '' },
      { id: 'r3', title: 'Desmos Check for Circle Questions', topic: 'Graphing', length: '28 min', link: '' },
    ],
    // Sample students. Remove them from the admin dashboard when real ones join.
    students: [
      {
        id: 'aisha', name: 'Aisha Rahman', email: DEMO_EMAIL, code: DEMO_CODE, phone: '', course: 'Cambridge A-Level Mathematics 9709', year: 'AS, Pure 1', active: true,
        lessonsDone: ['quad-1', 'quad-2', 'quad-3', 'coord-1', 'coord-2', 'diff-1', 'diff-2'],
        attendance: ['Quadratics recap', 'Discriminant clinic', 'Circle equations', 'Tangents introduction', 'Differentiation basics'].map((t, i) => past(18 - i * 4, t, 'Present', i)),
        scores: scores([12, 14, 13, 17]), quiz: null,
        homework: { 'hw-2': { status: 'marked', note: '', feedback: 'Clear method on the circle equation. Recheck the constant term.', score: 8, at: now - 120 * hour } },
        messages: [{ id: 'm1', from: 'teacher', text: 'Welcome to the portal. Your class times are under Live Classes. Please attempt the tangent worksheet before our next lesson.', at: now - 26 * hour, read: true }],
        pace: 'On track', parentNote: 'Quadratics are secure. Circle equations are nearly complete. Differentiation still needs timed practice on stationary points before the next mock.',
      },
      {
        id: 'omar', name: 'Omar Farooq', email: 'omar@demo.hamza', code: 'omar123', phone: '', course: 'GCSE Mathematics Higher', year: 'Year 11', active: true,
        lessonsDone: ['quad-1', 'quad-2', 'coord-1'],
        attendance: (['Present', 'Absent', 'Present', 'Late', 'Absent'] as const).map((s, i) => past(18 - i * 4, ['Quadratics recap', 'Discriminant clinic', 'Circle equations', 'Tangents introduction', 'Differentiation basics'][i], s, i)),
        scores: scores([9, 11, 10, 9]), quiz: { score: 2, total: 5, answers: { q1: 1, q2: 0, q3: 1, q4: 0, q5: 0 }, at: now - 70 * hour },
        homework: { 'hw-2': { status: 'submitted', note: 'I was not sure about question 4.', feedback: '', score: null, at: now - 20 * hour } },
        messages: [{ id: 'm1', from: 'student', text: 'Sir, can we go over question 4 of the circle set in the next class?', at: now - 19 * hour, read: false }],
        pace: 'Needs support', parentNote: '',
      },
      {
        id: 'emily', name: 'Emily Carter', email: 'emily@demo.hamza', code: 'emily123', phone: '', course: 'Digital SAT Math', year: 'Grade 11', active: true,
        lessonsDone: ['quad-1', 'quad-2', 'quad-3', 'coord-1', 'coord-2', 'coord-3', 'diff-1', 'diff-2', 'diff-3'],
        attendance: ['Circle equations', 'Tangents introduction', 'Differentiation basics'].map((t, i) => past(10 - i * 4, t, 'Present', i)),
        scores: scores([15, 16, 18, 19]), quiz: { score: 5, total: 5, answers: { q1: 1, q2: 1, q3: 1, q4: 1, q5: 1 }, at: now - 50 * hour },
        homework: {}, messages: [], pace: 'Ahead', parentNote: '',
      },
    ],
  };
}
