import { useState } from 'react';
import { Check, Copy, Link2, Upload, X } from 'lucide-react';
import type { UserProgress } from '../types/amc8';
import { decodeSyncCode, encodeSyncCode } from '../state/useProgress';

interface SyncModalProps {
  progress: UserProgress;
  onImport: (next: UserProgress) => void;
  onClose: () => void;
}

export function SyncModal({ progress, onImport, onClose }: SyncModalProps) {
  const [importText, setImportText] = useState('');
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const syncCode = encodeSyncCode(progress);
  const baseUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}${window.location.pathname}`
      : '';
  const syncLink = `${baseUrl}?sync=${encodeURIComponent(syncCode)}`;

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(syncCode);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2000);
    } catch {
      setStatusMsg({ type: 'err', text: 'Clipboard copy failed — select and copy manually.' });
    }
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(syncLink);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      setStatusMsg({ type: 'err', text: 'Clipboard copy failed.' });
    }
  };

  const handleImport = () => {
    const raw = importText.trim();
    let code = raw;
    // Also accept a full shareable URL pasted directly
    if (raw.includes('?sync=')) {
      try {
        const url = new URL(raw);
        code = url.searchParams.get('sync') ?? raw;
      } catch {
        // fallback to raw
      }
    }
    const decoded = decodeSyncCode(code);
    if (!decoded) {
      setStatusMsg({ type: 'err', text: 'Invalid sync code or link. Please double-check and try again.' });
      return;
    }
    onImport(decoded);
    setStatusMsg({ type: 'ok', text: 'Progress restored successfully!' });
    setImportText('');
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <h3>Sync Across Devices</h3>
          <button className="icon-btn" onClick={onClose} aria-label="Close sync modal">
            <X size={16} />
          </button>
        </div>

        <p style={{ fontSize: 14, color: 'var(--ink-secondary)', marginTop: 0 }}>
          Progress is saved automatically on this browser. To move your mastery, streaks, and
          exam history to an iPad or another laptop, copy a <strong>Sync Link</strong> or{' '}
          <strong>Sync Code</strong> below.
        </p>

        <div style={{ marginTop: 16 }}>
          <div style={{ fontSize: 12, fontWeight: 700, textTransform: 'uppercase', color: 'var(--ink-muted)', marginBottom: 6 }}>
            Export from this device
          </div>
          <div style={{ display: 'flex', gap: 8, marginBottom: 10, flexWrap: 'wrap' }}>
            <button id="sync-copy-link" className="btn btn-primary btn-sm" onClick={handleCopyLink}>
              {copiedLink ? <Check size={14} /> : <Link2 size={14} />}
              {copiedLink ? 'Sync Link Copied!' : 'Copy Shareable Sync Link'}
            </button>
            <button id="sync-copy-code" className="btn btn-secondary btn-sm" onClick={handleCopyCode}>
              {copiedCode ? <Check size={14} /> : <Copy size={14} />}
              {copiedCode ? 'Code Copied!' : 'Copy Sync Code'}
            </button>
          </div>
          <textarea
            className="code-textarea"
            readOnly
            value={syncCode}
            aria-label="Exported sync code"
            onFocus={(e) => e.currentTarget.select()}
          />
        </div>

        <div style={{ marginTop: 20, paddingTop: 16, borderTop: '1px solid var(--border-light)' }}>
          <div style={{ fontSize: 12, fontWeight: 700, textTransform: 'uppercase', color: 'var(--ink-muted)', marginBottom: 6 }}>
            Import on this device
          </div>
          <textarea
            id="sync-import-input"
            className="code-textarea"
            placeholder="Paste a Sync Code or full Sync Link here..."
            value={importText}
            onChange={(e) => setImportText(e.target.value)}
          />
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 10 }}>
            {statusMsg ? (
              <span
                style={{
                  fontSize: 13,
                  fontWeight: 600,
                  color: statusMsg.type === 'ok' ? 'var(--success)' : 'var(--danger)',
                }}
              >
                {statusMsg.text}
              </span>
            ) : (
              <span />
            )}
            <button
              id="sync-restore-btn"
              className="btn btn-accent btn-sm"
              disabled={!importText.trim()}
              onClick={handleImport}
            >
              <Upload size={14} />
              Restore Progress
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
