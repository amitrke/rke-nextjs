import { randomUUID } from 'node:crypto';
import type { NextApiRequest, NextApiResponse } from 'next';
import { getFirestore } from 'firebase-admin/firestore';
import initApp, { getIsAdmin, verifyIdToken } from '../../firebase/firebaseAdmin';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
    if (req.method !== 'POST' && req.method !== 'DELETE') {
        return res.status(405).end();
    }
    const auth = req.headers.authorization;
    if (!auth?.startsWith('Bearer ')) return res.status(401).end();

    const user = await verifyIdToken(auth.slice(7)).catch(() => null);
    if (!user) return res.status(401).end();
    if (!await getIsAdmin(user.uid)) return res.status(403).end();

    initApp();
    const ref = getFirestore().doc('appconfig/notices');
    if (req.method === 'DELETE') {
        await ref.delete();
        return res.status(204).end();
    }

    const { message, link = '', severity, startAt, endAt } = req.body ?? {};
    if (typeof message !== 'string' || !message.trim() || message.length > 300 ||
        typeof link !== 'string' || (link && (!/^https?:\/\//i.test(link) || !URL.canParse(link))) ||
        !['info', 'urgent'].includes(severity) ||
        !Number.isSafeInteger(startAt) || !Number.isSafeInteger(endAt) ||
        startAt >= endAt || endAt > 8640000000000000 || startAt < -8640000000000000) {
        return res.status(400).end();
    }

    await ref.set({ id: randomUUID(), message: message.trim(), link, severity, startAt, endAt });
    return res.status(204).end();
}
