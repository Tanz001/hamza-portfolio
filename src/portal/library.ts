/**
 * Every PDF in the student portal.
 *
 * To replace one: put the new file in /public/pdfs and change `file` here.
 * To add one: copy a line and edit it. Titles can be anything.
 */
export type PdfItem = { title: string; detail: string; file: string };
export type PdfGroup = { id: string; title: string; intro: string; items: PdfItem[] };

export const testGroups: PdfGroup[] = [
  {
    id: 'diagnostic',
    title: 'Diagnostic tests',
    intro: 'Start here. Pick the paper for your level, work without help and show every step. The result shows which topics to rebuild first, and your study plan is written from it.',
    items: [
      { title: 'Grades 4 to 6', detail: 'Number, fractions and measures. 30 minutes', file: 'diagnostic-grades-4-6.pdf' },
      { title: 'Grades 7 and 8', detail: 'Ratio, percentages and first algebra. 35 minutes', file: 'diagnostic-grades-7-8.pdf' },
      { title: 'GCSE and O-Level', detail: 'Algebra, graphs, trigonometry, circles. 45 minutes', file: 'diagnostic-gcse-olevel.pdf' },
      { title: 'AS Pure 1 and Digital SAT', detail: 'Functions, quadratics, first calculus. 45 minutes', file: 'diagnostic-as-sat.pdf' },
    ],
  },
  {
    id: 'weekly',
    title: 'Weekly tests',
    intro: 'One short timed test at the end of each week. Each is marked out of 20, with marks for method as well as for the answer.',
    items: [
      { title: 'Weekly test 1: Quadratics', detail: 'Factorising, completing the square, discriminant', file: 'weekly-test-1-quadratics.pdf' },
      { title: 'Weekly test 2: Circles', detail: 'Lines, distances, circles and tangents', file: 'weekly-test-2-circles.pdf' },
      { title: 'Weekly test 3: Differentiation', detail: 'Gradients, tangents and stationary points', file: 'weekly-test-3-differentiation.pdf' },
      { title: 'Weekly test 4: Trigonometry', detail: 'Exact values, identities and equations', file: 'weekly-test-4-trigonometry.pdf' },
    ],
  },
];

export const noteGroups: PdfGroup[] = [
  {
    id: 'worked',
    title: 'Annotated worked solutions',
    intro: 'The working an examiner wants to see on the left, and the reason for each line on the right. Common student traps are highlighted.',
    items: [
      { title: 'Quadratics', detail: 'Roots, turning points and equal roots', file: 'worked-solutions-quadratics.pdf' },
      { title: 'Circles', detail: 'Centre and radius, tangents, intersections', file: 'worked-solutions-circles.pdf' },
      { title: 'Differentiation', detail: 'Tangents, stationary points, optimisation', file: 'worked-solutions-differentiation.pdf' },
      { title: 'Trigonometric equations', detail: 'Every solution in the interval', file: 'worked-solutions-trigonometry.pdf' },
    ],
  },
  {
    id: 'smart',
    title: 'Smart notes',
    intro: 'A whole topic on one page: the formulas, what they mean and a checklist before you hand your work in.',
    items: [
      { title: 'Quadratics', detail: 'Three methods and the discriminant', file: 'smart-notes-quadratics.pdf' },
      { title: 'Coordinate geometry', detail: 'Lines and circles', file: 'smart-notes-coordinate-geometry.pdf' },
      { title: 'Differentiation', detail: 'Rules, tangents and stationary points', file: 'smart-notes-differentiation.pdf' },
      { title: 'Trigonometry', detail: 'Exact values, identities and CAST', file: 'smart-notes-trigonometry.pdf' },
    ],
  },
];
