export const DEMO_EMAIL = 'student@demo.hamza';
export const DEMO_PASSWORD = 'demo123';
export const SESSION_KEY = 'hq-portal-session';
export const PROGRESS_KEY = 'hq-portal-progress';

export type PortalSession = {
  name: string;
  email: string;
  course: string;
  year: string;
};

export type AssignmentStatus = 'due' | 'submitted' | 'marked';

export type PortalProgress = {
  quizScore: number | null;
  assignments: Record<string, { status: AssignmentStatus; note: string }>;
  messages: { id: string; from: 'student' | 'teacher'; text: string; time: string }[];
};

export const demoStudent: PortalSession = {
  name: 'Aisha Rahman',
  email: DEMO_EMAIL,
  course: 'Cambridge A-Level Mathematics 9709',
  year: 'AS · Pure 1',
};

export const modules = [
  {
    id: 'quad',
    title: 'Quadratics & Discriminant',
    progress: 100,
    lessons: [
      { title: 'Completing the square', done: true },
      { title: 'Discriminant conditions', done: true },
      { title: 'Quadratic inequalities', done: true },
    ],
  },
  {
    id: 'coord',
    title: 'Coordinate Geometry & Circles',
    progress: 80,
    lessons: [
      { title: 'Equation of a circle', done: true },
      { title: 'Tangents and normals', done: true },
      { title: 'Intersection of line and circle', done: false },
    ],
  },
  {
    id: 'diff',
    title: 'Differentiation & Tangents',
    progress: 34,
    lessons: [
      { title: 'First principles reminder', done: true },
      { title: 'Stationary points', done: true },
      { title: 'Optimisation problems', done: false },
      { title: 'Second derivative test', done: false },
    ],
  },
];

export const liveClasses = [
  {
    id: 'live-1',
    title: 'Stationary Points & Second Derivative Test',
    when: 'Thursday · 18:00 GMT',
    duration: '60 min',
    status: 'Confirmed',
  },
  {
    id: 'live-2',
    title: 'Circle Equations Past-Paper Clinic',
    when: 'Saturday · 16:30 GMT',
    duration: '60 min',
    status: 'Scheduled',
  },
];

export const replays = [
  { id: 'r1', title: 'Chain Rule Workshop', length: '52 min', topic: 'Pure 1' },
  { id: 'r2', title: 'M1 / A1 Method Marks on Quadratics', length: '41 min', topic: 'Exam technique' },
  { id: 'r3', title: 'Desmos Check for Circle Questions', length: '28 min', topic: 'Graphing' },
];

export const defaultAssignments = [
  {
    id: 'hw-1',
    title: 'P1 Worksheet: Tangents to y = x² − 4x + 1',
    due: 'Due Friday',
    status: 'due' as AssignmentStatus,
  },
  {
    id: 'hw-2',
    title: 'Annotated circle theorem set',
    due: 'Submitted',
    status: 'marked' as AssignmentStatus,
    score: '8 / 10',
  },
];

export const quizQuestions = [
  {
    id: 'q1',
    prompt: 'The discriminant of 2x² − 7x + 3 = 0 is',
    options: ['1', '25', '49', '−25'],
    answer: 1,
    hint: 'b² − 4ac = 49 − 24.',
  },
  {
    id: 'q2',
    prompt: 'If y = x² − 6x + 11, the minimum point is',
    options: ['(3, 11)', '(3, 2)', '(−3, 2)', '(6, 11)'],
    answer: 1,
    hint: 'Complete the square: (x − 3)² + 2.',
  },
  {
    id: 'q3',
    prompt: 'A method mark M1 is awarded for',
    options: [
      'The final answer only',
      'A correct method step, even if later arithmetic slips',
      'Neat handwriting',
      'Using a calculator',
    ],
    answer: 1,
    hint: 'M1 credits the method, A1 credits accuracy.',
  },
  {
    id: 'q4',
    prompt: 'The gradient of the normal is',
    options: [
      'The same as the tangent',
      'The negative reciprocal of the tangent gradient',
      'Always 1',
      'The reciprocal only',
    ],
    answer: 1,
    hint: 'Normal gradient = −1 / tangent gradient.',
  },
  {
    id: 'q5',
    prompt: 'For Digital SAT Module 2, Desmos is most useful when',
    options: [
      'You skip reading the question',
      'A graph or intersection can confirm a solution quickly',
      'The question asks for a proof',
      'You want to avoid checking units',
    ],
    answer: 1,
    hint: 'Use the graph as a check, then write the algebra if the item needs it.',
  },
];

export const attendance = [
  { date: '4 Dec', topic: 'Quadratics recap', status: 'Present' },
  { date: '6 Dec', topic: 'Discriminant clinic', status: 'Present' },
  { date: '11 Dec', topic: 'Circle equations', status: 'Present' },
  { date: '13 Dec', topic: 'Tangents introduction', status: 'Present' },
  { date: '18 Dec', topic: 'Differentiation basics', status: 'Present' },
];

export const defaultMessages: PortalProgress['messages'] = [
  {
    id: 'm1',
    from: 'teacher',
    text: 'Welcome to the portal. Your next live class is Thursday at 18:00 GMT. Please attempt the tangent worksheet before then.',
    time: 'Today · 09:10',
  },
];

export function loadSession(): PortalSession | null {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    return raw ? (JSON.parse(raw) as PortalSession) : null;
  } catch {
    return null;
  }
}

export function saveSession(session: PortalSession | null) {
  if (!session) {
    sessionStorage.removeItem(SESSION_KEY);
    return;
  }
  sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

export function loadProgress(): PortalProgress {
  try {
    const raw = sessionStorage.getItem(PROGRESS_KEY);
    if (raw) return JSON.parse(raw) as PortalProgress;
  } catch {
    /* ignore */
  }
  return {
    quizScore: null,
    assignments: {
      'hw-1': { status: 'due', note: '' },
      'hw-2': { status: 'marked', note: 'Clear method on the circle equation. Recheck the constant term.' },
    },
    messages: defaultMessages,
  };
}

export function saveProgress(progress: PortalProgress) {
  sessionStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
}
