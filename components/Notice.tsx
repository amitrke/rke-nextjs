import { useEffect, useState } from 'react';
import { doc, getFirestore, onSnapshot } from 'firebase/firestore';
import { initApp } from '../firebase/initFirebase';

type Notice = {
    id: string;
    message: string;
    link: string;
    severity: 'info' | 'urgent';
    startAt: number;
    endAt: number;
};

function useNotice() {
    const [notice, setNotice] = useState<Notice | null>();
    useEffect(() => {
        const ref = doc(getFirestore(initApp()), 'appconfig/notices');
        return onSnapshot(ref, snapshot => setNotice(snapshot.exists() ? snapshot.data() as Notice : null));
    }, []);
    return notice;
}

const dismissalKey = 'dismissedNotice';

export function NoticeBanner() {
    const notice = useNotice();
    const [visibleId, setVisibleId] = useState('');
    const [dismissedId, setDismissedId] = useState('');
    useEffect(() => {
        if (!notice || dismissedId === notice.id) return;
        try {
            if (localStorage.getItem(dismissalKey) === notice.id) return;
        } catch { /* Storage may be disabled. */ }
        let timer: number;
        function update() {
            const now = Date.now();
            const active = now >= notice.startAt && now < notice.endAt;
            setVisibleId(active ? notice.id : '');
            if (now < notice.endAt) {
                // Browsers clamp delays longer than about 25 days.
                timer = window.setTimeout(update, Math.min((active ? notice.endAt : notice.startAt) - now, 2147483647));
            }
        }
        update();
        return () => window.clearTimeout(timer);
    }, [notice, dismissedId]);

    if (!notice || visibleId !== notice.id) return null;
    const urgent = notice.severity === 'urgent';
    function dismiss() {
        setDismissedId(notice.id);
        setVisibleId('');
        try { localStorage.setItem(dismissalKey, notice.id); } catch { /* Dismiss for this visit. */ }
    }
    return (
        <aside role={urgent ? 'alert' : 'status'} className={`flex items-center justify-center gap-4 px-4 py-3 ${urgent ? 'bg-red-100 text-red-900' : 'bg-blue-100 text-blue-900'}`}>
            <p className="break-words">
                {notice.message} {notice.link && <a className="underline" href={notice.link}>Learn more</a>}
            </p>
            <button type="button" aria-label="Dismiss notice" onClick={dismiss}>✕</button>
        </aside>
    );
}

function localTime(ms: number) {
    return new Date(ms - new Date(ms).getTimezoneOffset() * 60000).toISOString().slice(0, 16);
}

export function NoticeEditor({ getToken }: { getToken: () => Promise<string> }) {
    const notice = useNotice();
    const [status, setStatus] = useState('');
    const [saving, setSaving] = useState(false);
    if (notice === undefined) return null;

    async function save(form?: HTMLFormElement) {
        const data = form && new FormData(form);
        const body = data && {
            message: data.get('message'),
            link: data.get('link'),
            severity: data.get('severity'),
            startAt: new Date(String(data.get('startAt'))).getTime(),
            endAt: new Date(String(data.get('endAt'))).getTime(),
        };
        if (body && body.startAt >= body.endAt) return setStatus('End must be after start.');
        setSaving(true);
        try {
            const response = await fetch('/api/notice', {
                method: form ? 'POST' : 'DELETE',
                headers: { Authorization: `Bearer ${await getToken()}`, 'Content-Type': 'application/json' },
                body: JSON.stringify(body),
            });
            setStatus(response.ok ? (form ? 'Notice saved.' : 'Notice removed.') : 'Could not update notice. Check the fields and try again.');
        } catch {
            setStatus('Could not update notice. Please try again.');
        } finally {
            setSaving(false);
        }
    }

    return (
        <details className="mb-4 rounded border p-4">
            <summary className="cursor-pointer font-semibold">Site notice</summary>
            <form key={notice?.id ?? 'new'} className="mt-3 grid gap-3" onSubmit={event => { event.preventDefault(); save(event.currentTarget); }}>
                <label>Message <input className="w-full rounded border p-2" name="message" required maxLength={300} defaultValue={notice?.message} /></label>
                <label>Optional link <input className="w-full rounded border p-2" name="link" type="url" pattern="https?://.+" defaultValue={notice?.link} /></label>
                <label>Severity <select name="severity" defaultValue={notice?.severity}>
                    <option value="info">Information</option>
                    <option value="urgent">Urgent</option>
                </select></label>
                <label>Starts (local time) <input type="datetime-local" required name="startAt" defaultValue={notice && localTime(notice.startAt)} /></label>
                <label>Ends (local time) <input type="datetime-local" required name="endAt" defaultValue={notice && localTime(notice.endAt)} /></label>
                <p>Saving replaces the current notice and resets dismissals.</p>
                <div className="flex gap-4">
                    <button className="rounded bg-blue-700 px-3 py-2 text-white" disabled={saving}>Save notice</button>
                    {notice && <button type="button" disabled={saving} onClick={() => save()}>Remove notice</button>}
                </div>
            </form>
            <p role="status">{status}</p>
        </details>
    );
}
