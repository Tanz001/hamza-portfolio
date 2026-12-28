import { useRef, useState } from 'react';
import { Download, Upload } from 'lucide-react';
import { exportSite, replaceSite } from '../../data/site';
import { PageTitle } from '../parts';
import { getData, isPortalData, replaceData, resetData, update, useData } from '../store';
import { btn, btnSoft, DeleteButton, Field, Panel } from './ui';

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
      <Panel title="Announcement" note="Shown at the top of every student’s dashboard. Leave it empty to hide it.">
        <Field label="Text" rows={3} value={announcement} onChange={(v) => update((d) => void (d.announcement = v))} placeholder="No classes on Friday. Weekly test 4 moves to Sunday." />
      </Panel>
      <Panel title="Where your changes are kept" note="Everything on this dashboard is saved in this browser only. Other phones and computers, and visitors to the live website, do not see it until the portal is connected to a server." />
      <Panel title="Backup" note="Saves students, marks, messages, classes and website text to one file. Uploaded PDFs and photos are not included. Student access codes are, so keep the file private.">
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={backup} className={btn}><Download className="h-[18px] w-[18px]" /> Download backup</button>
          <button type="button" onClick={() => input.current?.click()} className={btnSoft}><Upload className="h-[18px] w-[18px]" /> Restore from a backup</button>
          <input ref={input} type="file" accept=".json" aria-label="Backup file" className="hidden" onChange={(e) => restore(e.target.files?.[0])} />
        </div>
        {message && <p role="status" className="mt-3 text-[15px]">{message}</p>}
      </Panel>
      <Panel title="Start again" note="Puts the sample students, classes and content back. Your students, marks and messages are deleted. Website text and uploaded files stay.">
        <DeleteButton wide what="all portal data" onDelete={() => { resetData(); setMessage(''); }} />
      </Panel>
    </div>
  );
}
