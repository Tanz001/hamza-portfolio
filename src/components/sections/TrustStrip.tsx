import content from '../../data/content.json';

export function TrustStrip() {
  const boards = content.trustStrip.boards;
  return (
    <section aria-label="Exam boards and curricula" className="strip-wrap overflow-hidden bg-ink py-6 text-white">
      <ul className="sr-only">
        {boards.map((board) => <li key={board}>{board}</li>)}
      </ul>
      <div aria-hidden="true" className="strip flex w-max">
        {[0, 1, 2, 3].map((copy) => (
          <div key={copy} className="flex shrink-0">
            {boards.map((board) => (
              <span key={board} className="font-display flex items-center whitespace-nowrap text-[26px] sm:text-[32px]">
                {board}
                <svg viewBox="0 0 28 22" className="mx-8 h-5 w-6" fill="none">
                  <path d="M3 12.2C6.2 14.4 8.3 17.5 10.2 19.2C14.3 12.2 20.1 6.3 25.5 2.5" stroke="#E4FF45" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}
