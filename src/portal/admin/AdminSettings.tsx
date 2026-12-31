import { useRef, useState } from 'react';
import { Download, Upload } from 'lucide-react';
import { exportSite, replaceSite } from '../../data/site';
import { PageTitle } from '../parts';
import { PasswordForm } from '../PasswordForm';
import { changeOwnPassword, getData, isPortalData, replaceData, resetData, update, useData } from '../store';
import { btn, btnSoft, Field, Panel } from './ui';

export function AdminSettings() {
  const { announcement } = useData();
  const input = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState('');

  const backup = () => {
    const url = URL.createObjectURL(new Blob([JSON.stringify({ portal: getData(), site: exportSite() }, null, 2)], { type: 'application/json' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `hamza-portal-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 10_000);
  };

  const restore = async (file?: File) => {
    if (!file) return;
    try {
      const saved = JSON.parse(await file.text());
      if (!isPortalData(saved.portal) || typeof saved.site !== 'object') throw new Error('shape');
      replaceData(saved.portal);
      replaceSite(saved.site ?? {});
      setMessage('Backup restored.');
    } catch {
      setMessage('That file is not a portal backup. Nothing was changed.');
    }
    if (input.current) input.current.value = '';
  };

  return (
    <div className="grid grid-cols-1 gap-4 lg:gap-5">
      <PageTitle title="Settings" />
      <Panel title="Your password" note="Change the password you use to sign in as admin.">
        <PasswordForm requireCurrent submitLabel="Save password" onSave={changeOwnPassword} />
      </Panel>
      <Panel title="Announcement" note="Shown at the top of every student’s dashboard. Leave it empty to hide it.">
        <Field label="Text" rows={3} value={announcement} onChange={(v) => update((d) => void (d.announcement = v))} placeholder="No classes on Friday. Weekly test 4 moves to Sunday." />
      </Panel>
      <Panel title="Where your changes are kept" note="Students, marks, messages, website text and uploaded files are saved in the classroom database. A change made here appears for students on any device." />
      <Panel title="Backup" note="Saves students, marks, messages, classes and website text to one file. Uploaded PDFs and photos are not included. Student passwords are, so keep the file private.">
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={backup} className={btn}><Download className="h-[18px] w-[18px]" /> Download backup</button>
          <button type="button" onClick={() => input.current?.click()} className={btnSoft}><Upload className="h-[18px] w-[18px]" /> Restore from a backup</button>
          <input ref={input} type="file" accept=".json" aria-label="Backup file" className="hidden" onChange={(e) => restore(e.target.files?.[0])} />
        </div>
        {message && <p role="status" className="mt-3 text-[15px]">{message}</p>}
      </Panel>
      <Panel title="Reload" note="Loads the latest classroom data from the server. This does not delete students or marks.">
        <button type="button" className={btnSoft} onClick={() => { void resetData(); setMessage('Classroom data reloaded.'); }}>Reload classroom data</button>
      </Panel>
    </div>
  );
}
