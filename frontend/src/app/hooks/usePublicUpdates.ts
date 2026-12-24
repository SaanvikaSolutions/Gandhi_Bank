import { useEffect, useState } from 'react';
import { getPublicDocuments } from '../../services/documentProofService';
import { getDownloadFileUrl, getDownloads, publicNoticeCategory } from '../../services/downloadService';

interface PublicUpdate {
  id: string;
  title: string;
  category: string;
  date: string;
  link: string;
  opensDocument?: boolean;
}

interface DownloadNotice {
  _id: string;
  title?: string;
  category?: string;
  createdAt?: string;
  fileUrl?: string;
}

const dateFormatter = new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeZone: 'Asia/Kolkata' });
const currentWindow = 90 * 24 * 60 * 60 * 1000;

export function usePublicUpdates() {
  const [updates, setUpdates] = useState<PublicUpdate[]>();

  useEffect(() => {
    const request = new AbortController();

    async function load() {
      const [downloads, auctions] = await Promise.allSettled([
        getDownloads(request.signal),
        getPublicDocuments('auction-notices', undefined, request.signal),
      ]);
      if (request.signal.aborted) return;

      const items: PublicUpdate[] = [];
      if (downloads.status === 'fulfilled' && Array.isArray(downloads.value.data?.data)) {
        for (const file of downloads.value.data.data as DownloadNotice[]) {
          if (file.category !== publicNoticeCategory || !file.createdAt || !file.title?.trim()) continue;
          const link = getDownloadFileUrl(file.fileUrl);
          if (link) items.push({ id: file._id, title: file.title, category: 'Notices', date: file.createdAt, link, opensDocument: true });
        }
      }
      if (auctions.status === 'fulfilled') {
        const seen = new Set<string>();
        const latestVersions = [...auctions.value].sort((a, b) => b.version - a.version);
        for (const notice of latestVersions) {
          if (!notice.subjectId || seen.has(notice.documentId)) continue;
          seen.add(notice.documentId);
          items.push({ id: notice._id, title: notice.title, category: 'Auctions', date: notice.issueDate, link: `/auctions#auction-${notice.subjectId}` });
        }
      }

      const now = Date.now();
      setUpdates(items.flatMap(item => {
        const time = Date.parse(item.date);
        return time >= now - currentWindow && time <= now ? [{ ...item, date: dateFormatter.format(time), time }] : [];
      }).sort((a, b) => b.time - a.time).slice(0, 3));
    }

    void load();
    return () => request.abort();
  }, []);

  return updates;
}
