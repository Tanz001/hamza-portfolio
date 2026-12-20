import { useEffect, useRef, useState } from 'react';
import { ArrowRight, ExternalLink, FileText, Play } from 'lucide-react';
import vaultData from '../../data/vault.json';
import { gsap, preparePenPaths, prefersReducedMotion } from '../../lib/gsap';
import { KaTeXMath } from '../ui/KaTeXMath';
import { Modal } from '../ui/Modal';
import { PenCircle, PenTick } from '../ui/RedPenMarks';

interface StudyVaultSectionProps {
  onBookClick: () => void;
}

type DifficultyKey = 'Easy' | 'Medium' | 'Hard';
type VideoItem = (typeof vaultData.videos)[number];
type PdfItem = (typeof vaultData.pdfs.Easy)[number];

export function StudyVaultSection({ onBookClick }: StudyVaultSectionProps) {
  const [mode, setMode] = useState<'student' | 'examiner'>('examiner');
  const [difficulty, setDifficulty] = useState<DifficultyKey>('Medium');
  const [activeVideo, setActiveVideo] = useState<VideoItem | null>(null);
  const [activePdf, setActivePdf] = useState<PdfItem | null>(null);
  const demoRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (mode !== 'examiner' || !demoRef.current) return;
    const paths = preparePenPaths(demoRef.current);
    if (prefersReducedMotion()) return;

    gsap.to(paths, {
      strokeDashoffset: 0,
      duration: 0.65,
      ease: 'power2.inOut',
      stagger: 0.18,
    });
  }, [mode]);

  const handlePdfClick = (pdf: PdfItem) => {
    if (!pdf.isPlaceholder && pdf.driveUrl.startsWith('http')) {
      window.open(pdf.driveUrl, '_blank', 'noopener,noreferrer');
      return;
    }
    setActivePdf(pdf);
  };

  return (
    <section id="vault" className="section-pad bg-paper-2 border-y border-line">
      <div className="mx-auto max-w-[1240px] px-5 sm:px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div className="max-w-[680px]">
            <p className="mono-label text-muted mb-4">Study Vault</p>
            <h2 className="h2-editorial text-ink">
              Try the teaching{' '}
              <em className="italic highlight-swipe is-active">before you book.</em>
            </h2>
          </div>

          <p className="text-[15px] text-ink-soft max-w-[36ch]">
            Inspect a real examiner-annotated solution, preview short lesson clips, and download sample practice sheets.
          </p>
        </div>

        {/* Part A: Interactive Worked-Solution Demo */}
        <div className="editorial-card p-6 sm:p-8 lg:p-10 mb-14">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-line">
            <div>
              <span className="mono-label text-[11px] text-cobalt">
                Interactive Proof Demo · Cambridge 4024 / GCSE Higher
              </span>
              <h3 className="font-display text-2xl sm:text-3xl text-ink mt-1">
                Complete the square &amp; find the turning point
              </h3>
            </div>

            {/* Toggle: Student attempt / Examiner-marked */}
            <div
              role="group"
              aria-label="Solution grading view"
              className="inline-flex items-center p-1 rounded-full bg-paper-2 border border-line w-fit shrink-0"
            >
              <button
                type="button"
                onClick={() => setMode('student')}
                className={`px-4 py-2 rounded-full text-[13px] font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  mode === 'student'
                    ? 'bg-ink text-white'
                    : 'text-ink-soft hover:text-ink'
                }`}
              >
                Student attempt
              </button>
              <button
                type="button"
                onClick={() => setMode('examiner')}
                className={`px-4 py-2 rounded-full text-[13px] font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  mode === 'examiner'
                    ? 'bg-pen-red text-white'
                    : 'text-ink-soft hover:text-ink'
                }`}
              >
                Examiner-marked
              </button>
            </div>
          </div>

          <div ref={demoRef} className="mt-7 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Problem + lines */}
            <div className="lg:col-span-8 space-y-5">
              <div className="rounded-[14px] bg-paper border border-line p-4 sm:p-5 flex flex-wrap items-baseline justify-between gap-3">
                <div className="text-[15px] text-ink-soft">
                  Write{' '}
                  <KaTeXMath latex="x^2 - 6x + 11" className="text-ink text-[17px] mx-1" />{' '}
                  in the form{' '}
                  <KaTeXMath latex="(x - p)^2 + q" className="text-ink text-[17px] mx-1" />
                  , then state the minimum point.
                </div>
                <span className="mono-label text-[11px] text-muted tabular-nums">[3 Marks]</span>
              </div>

              {mode === 'student' ? (
                <div className="space-y-4 px-2 py-2 transition-opacity duration-300">
                  <div className="py-2 border-b border-dashed border-line flex items-center justify-between gap-3">
                    <KaTeXMath latex="x^2 - 6x + 11 = (x - 3)^2 + 11" className="text-[18px] text-ink" />
                    <span className="mono-label text-[11px] text-muted">no subtraction shown</span>
                  </div>
                  <div className="py-2 border-b border-dashed border-line flex items-center justify-between gap-3">
                    <KaTeXMath latex="\text{Minimum point: } (3, 11)" className="text-[18px] text-ink" />
                    <span className="mono-label text-[11px] text-muted">guessed y-value</span>
                  </div>
                  <p className="text-[15px] text-ink-soft pt-2">
                    In a rushed test, the student remembers halving 6 to get 3, but forgets to subtract{' '}
                    <KaTeXMath latex="3^2 = 9" className="text-ink" />. Result:{' '}
                    <strong className="text-ink">1 out of 3 marks.</strong>
                  </p>
                </div>
              ) : (
                <div className="space-y-4 px-2 py-2 transition-opacity duration-300">
                  {/* Line 1 */}
                  <div className="py-2 border-b border-dashed border-line flex flex-wrap items-center justify-between gap-3">
                    <KaTeXMath
                      latex="(x - 3)^2 - 3^2 + 11"
                      className="text-[18px] sm:text-[19px] text-ink"
                    />
                    <span className="inline-flex items-center gap-1.5 font-mono text-[12px] font-semibold text-pen-red">
                      <PenTick className="w-5 h-4" />
                      M1 · subtract 3²
                    </span>
                  </div>

                  {/* Line 2 */}
                  <div className="py-2 border-b border-dashed border-line flex flex-wrap items-center justify-between gap-3">
                    <KaTeXMath
                      latex="(x - 3)^2 + 2"
                      className="text-[18px] sm:text-[19px] text-ink"
                    />
                    <span className="inline-flex items-center gap-1.5 font-mono text-[12px] font-semibold text-pen-red">
                      <PenTick className="w-5 h-4" />
                      A1 · exact form
                    </span>
                  </div>

                  {/* Line 3 */}
                  <div className="py-2 flex flex-wrap items-center justify-between gap-3">
                    <div className="relative inline-flex items-center px-5 py-2">
                      <KaTeXMath
                        latex="\text{Minimum turning point: } (3, 2)"
                        className="relative z-10 text-[17px] sm:text-[19px] text-ink font-medium"
                      />
                      <div className="pointer-events-none absolute -inset-1">
                        <PenCircle className="w-full h-full" />
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1.5 font-mono text-[12px] font-semibold text-pen-red">
                      <PenTick className="w-5 h-4" />
                      B1 · coords correct
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Right score & margin comment card */}
            <div className="lg:col-span-4 rounded-[16px] bg-paper border border-line p-5 sm:p-6 space-y-4">
              <div className="flex items-center justify-between">
                <span className="mono-label text-[11px] text-muted">Awarded Score</span>
                <span
                  className={`font-display text-4xl tabular-nums ${
                    mode === 'examiner' ? 'text-pen-red' : 'text-ink-soft'
                  }`}
                >
                  {mode === 'examiner' ? '3 / 3' : '1 / 3'}
                </span>
              </div>
              <div className="h-px bg-line" />
              <p className="font-display italic text-[22px] leading-snug text-ink">
                {mode === 'examiner'
                  ? '“Always write the −3² term explicitly. That single line secures M1 even if you mis-add at the end.”'
                  : '“Toggle to Examiner-marked to see the exact step examiners expect to award M1, A1, and B1.”'}
              </p>
              <p className="mono-label text-[10px] text-muted">
                Rubric tags: M1 (Method) · A1 (Accuracy) · B1 (Independent)
              </p>
            </div>
          </div>
        </div>

        {/* Part B: 4 YouTube Video Demos (Lite-Embed Bento Row) */}
        <div className="mb-14">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
            <div>
              <p className="mono-label text-muted">Video Walkthroughs</p>
              <h3 className="font-display text-3xl text-ink mt-1">
                Short clips straight from the whiteboard
              </h3>
            </div>
            <span className="text-[13px] text-muted">
              Placeholder YouTube slots — add video IDs in /src/data/vault.json
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {vaultData.videos.map((video) => (
              <button
                key={video.id}
                type="button"
                onClick={() => setActiveVideo(video)}
                className="editorial-card editorial-card-hover overflow-hidden text-left group cursor-pointer flex flex-col h-full"
              >
                <div className="relative aspect-video w-full overflow-hidden bg-paper-2">
                  <img
                    src={video.thumbnail}
                    alt={video.title}
                    width={640}
                    height={360}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover object-[center_45%] transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-ink/60 via-ink/15 to-transparent" />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="h-12 w-12 rounded-full bg-white text-ink shadow-lg flex items-center justify-center transition-transform duration-300 group-hover:scale-110">
                      <Play className="w-5 h-5 fill-ink ml-0.5" />
                    </span>
                  </div>
                  <span className="absolute bottom-2.5 right-2.5 rounded-md bg-ink/85 text-white font-mono text-[11px] px-2 py-0.5 tabular-nums">
                    {video.duration}
                  </span>
                </div>
                <div className="p-4 flex flex-col gap-1.5 flex-1">
                  <span className="mono-label text-[10px] text-cobalt">{video.topic}</span>
                  <span className="text-[15px] font-medium text-ink leading-snug">
                    {video.title}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Part C: Difficulty Tabs + PDF Cards */}
        <div>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
            <div>
              <p className="mono-label text-muted">Annotated Practice Sets</p>
              <h3 className="font-display text-3xl text-ink mt-1">
                Free PDFs graded by difficulty
              </h3>
            </div>

            <div
              role="tablist"
              aria-label="Worksheet difficulty"
              className="inline-flex items-center p-1 rounded-full bg-paper border border-line w-fit"
            >
              {(['Easy', 'Medium', 'Hard'] as DifficultyKey[]).map((level) => (
                <button
                  key={level}
                  type="button"
                  role="tab"
                  aria-selected={difficulty === level}
                  onClick={() => setDifficulty(level)}
                  className={`px-4 py-1.5 rounded-full text-[13px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    difficulty === level
                      ? 'bg-ink text-white'
                      : 'text-ink-soft hover:text-ink'
                  }`}
                >
                  {level}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {vaultData.pdfs[difficulty].map((pdf) => (
              <button
                key={pdf.id}
                type="button"
                onClick={() => handlePdfClick(pdf)}
                className="editorial-card editorial-card-hover p-5 text-left flex flex-col justify-between gap-5 cursor-pointer group"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="h-10 w-10 rounded-xl bg-paper-2 border border-line flex items-center justify-center text-cobalt shrink-0">
                    <FileText className="w-5 h-5" />
                  </div>
                  <ExternalLink className="w-4 h-4 text-muted group-hover:text-cobalt transition-colors shrink-0" />
                </div>

                <div>
                  <h4 className="font-medium text-[16px] text-ink leading-snug">
                    {pdf.title}
                  </h4>
                  <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px] text-muted font-mono">
                    <span>{pdf.topic}</span>
                    <span>·</span>
                    <span className="tabular-nums">{pdf.pages} pages</span>
                    <span>·</span>
                    <span className="text-mint">Annotated Solutions</span>
                  </div>
                </div>
              </button>
            ))}
          </div>

          {/* Repeated primary CTA after Study Vault */}
          <div className="mt-12 flex justify-center">
            <button
              type="button"
              onClick={onBookClick}
              className="btn-primary cursor-pointer"
            >
              <span>Book Free 30-Min Trial</span>
              <ArrowRight className="w-4 h-4 btn-arrow" />
            </button>
          </div>
        </div>
      </div>

      {/* Video Modal */}
      <Modal
        isOpen={Boolean(activeVideo)}
        onClose={() => setActiveVideo(null)}
        title={activeVideo?.title ?? 'Lesson Preview'}
        maxWidthClass="max-w-3xl"
      >
        {activeVideo && (
          <div className="space-y-4">
            {activeVideo.youtubeId ? (
              <div className="aspect-video w-full overflow-hidden rounded-[16px] bg-ink">
                <iframe
                  title={activeVideo.title}
                  src={`https://www.youtube.com/embed/${activeVideo.youtubeId}?autoplay=1&rel=0`}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="h-full w-full"
                />
              </div>
            ) : (
              <div className="relative aspect-video w-full overflow-hidden rounded-[16px] bg-ink">
                <img
                  src={activeVideo.thumbnail}
                  alt={activeVideo.title}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover opacity-55"
                />
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-6 text-white">
                  <span className="mono-label text-[11px] text-highlighter mb-2">
                    Placeholder Video Slot
                  </span>
                  <p className="font-display text-2xl sm:text-3xl max-w-md">
                    {activeVideo.title}
                  </p>
                  <p className="text-sm text-white/80 mt-2 max-w-md">
                    Add your YouTube video ID to <code className="font-mono text-xs">/src/data/vault.json</code> to embed the full player here.
                  </p>
                </div>
              </div>
            )}
            <p className="text-[15px] text-ink-soft">{activeVideo.summary}</p>
          </div>
        )}
      </Modal>

      {/* PDF Placeholder Modal */}
      <Modal
        isOpen={Boolean(activePdf)}
        onClose={() => setActivePdf(null)}
        title={activePdf?.title ?? 'Practice Worksheet'}
      >
        {activePdf && (
          <div className="space-y-4">
            <div className="rounded-[16px] bg-paper border border-line p-5">
              <div className="mono-label text-[11px] text-coral mb-1">
                Placeholder Google Drive Link
              </div>
              <p className="text-[15px] text-ink-soft">
                This card represents <strong>{activePdf.title}</strong> ({activePdf.pages} pages, Annotated Solutions). Replace <code className="font-mono text-xs">driveUrl</code> in <code className="font-mono text-xs">/src/data/vault.json</code> with your shared Google Drive PDF link so it opens directly in a new tab.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setActivePdf(null);
                onBookClick();
              }}
              className="btn-primary cursor-pointer"
            >
              <span>Request Annotated Pack in Free Trial</span>
              <ArrowRight className="w-4 h-4 btn-arrow" />
            </button>
          </div>
        )}
      </Modal>
    </section>
  );
}
