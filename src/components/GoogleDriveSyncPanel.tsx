import React, { useEffect, useState } from 'react';
import {
  ChevronDown,
  FolderPlus,
  HardDrive,
  RefreshCw,
  Trash2,
  Download,
  Check,
  X,
  AlertCircle,
} from 'lucide-react';
import { StudioConfig } from '../types/portfolio';
import { OWNER_PASSCODE } from '../data/portfolioStore';

interface GDriveFolderRef {
  id: string;
  name: string;
}

interface DriveVideoItem {
  id: string;
  name: string;
  mimeType: string;
  size: string;
  folderId: string;
  folderName: string;
}

interface GoogleDriveSyncPanelProps {
  onImported: (nextConfig: StudioConfig) => void;
  onNotify: (msg: string) => void;
}

const ADMIN_HEADERS = {
  'Content-Type': 'application/json',
  'x-studio-passcode': OWNER_PASSCODE,
};

export const GoogleDriveSyncPanel: React.FC<GoogleDriveSyncPanelProps> = ({
  onImported,
  onNotify,
}) => {
  const [open, setOpen] = useState(false);
  const [connected, setConnected] = useState(false);
  const [authMode, setAuthMode] = useState<'oauth' | 'apikey' | 'none'>('none');
  const [connectedEmail, setConnectedEmail] = useState('');
  const [hasOAuthClient, setHasOAuthClient] = useState(false);
  const [selectedFolders, setSelectedFolders] = useState<GDriveFolderRef[]>([]);

  // Auth setup fields
  const [clientId, setClientId] = useState('');
  const [clientSecret, setClientSecret] = useState('');
  const [apiKey, setApiKey] = useState('');

  // Folder browsing & resolving
  const [folderInput, setFolderInput] = useState('');
  const [driveFolders, setDriveFolders] = useState<GDriveFolderRef[]>([]);
  const [loadingFolders, setLoadingFolders] = useState(false);

  // Videos fetched from selected folders
  const [videos, setVideos] = useState<DriveVideoItem[]>([]);
  const [selectedVideoIds, setSelectedVideoIds] = useState<string[]>([]);
  const [loadingVideos, setLoadingVideos] = useState(false);
  const [importing, setImporting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadStatus = async () => {
    try {
      const res = await fetch('/api/gdrive/status', { headers: ADMIN_HEADERS });
      if (!res.ok) return;
      const data = await res.json();
      setConnected(Boolean(data.connected));
      setAuthMode(data.authMode || 'none');
      setConnectedEmail(data.connectedEmail || '');
      setHasOAuthClient(Boolean(data.hasOAuthClient));
      setSelectedFolders(Array.isArray(data.selectedFolders) ? data.selectedFolders : []);
    } catch {}
  };

  useEffect(() => {
    loadStatus();
    const onMessage = (e: MessageEvent) => {
      if (e.data?.type === 'gdrive_connected') {
        loadStatus();
        onNotify('Google Drive connected');
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, []);

  const handleSaveCredentialsAndConnect = async () => {
    setErrorMsg(null);
    if (clientId.trim() && clientSecret.trim()) {
      await fetch('/api/gdrive/config', {
        method: 'POST',
        headers: ADMIN_HEADERS,
        body: JSON.stringify({ clientId: clientId.trim(), clientSecret: clientSecret.trim() }),
      });
      await loadStatus();
    }
    const urlRes = await fetch('/api/gdrive/auth-url', { headers: ADMIN_HEADERS });
    const data = await urlRes.json().catch(() => ({}));
    if (!urlRes.ok || !data?.url) {
      setErrorMsg(data?.error || 'Enter OAuth Client ID & Client Secret first.');
      return;
    }
    window.open(data.url, 'gdrive_oauth', 'width=540,height=680');
  };

  const handleSaveApiKey = async () => {
    setErrorMsg(null);
    if (!apiKey.trim()) {
      setErrorMsg('Please enter a Google Drive API Key.');
      return;
    }
    const res = await fetch('/api/gdrive/config', {
      method: 'POST',
      headers: ADMIN_HEADERS,
      body: JSON.stringify({ apiKey: apiKey.trim() }),
    });
    if (res.ok) {
      setApiKey('');
      await loadStatus();
      onNotify('Google Drive API Key saved');
    }
  };

  const handleDisconnect = async () => {
    await fetch('/api/gdrive/config', {
      method: 'POST',
      headers: ADMIN_HEADERS,
      body: JSON.stringify({ disconnect: true }),
    });
    setVideos([]);
    setDriveFolders([]);
    await loadStatus();
    onNotify('Disconnected Google Drive');
  };

  const handleBrowseFolders = async () => {
    setErrorMsg(null);
    setLoadingFolders(true);
    try {
      const res = await fetch('/api/gdrive/folders', { headers: ADMIN_HEADERS });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErrorMsg(data?.error || 'Could not browse Drive folders.');
        return;
      }
      setDriveFolders(Array.isArray(data.folders) ? data.folders : []);
    } finally {
      setLoadingFolders(false);
    }
  };

  const handleAddFolder = async (folderIdOrUrl: string, name?: string) => {
    setErrorMsg(null);
    if (!folderIdOrUrl.trim()) return;
    const res = await fetch('/api/gdrive/folders/resolve', {
      method: 'POST',
      headers: ADMIN_HEADERS,
      body: JSON.stringify({ folderInput: folderIdOrUrl.trim(), name }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setErrorMsg(data?.error || 'Failed to add folder.');
      return;
    }
    setSelectedFolders(data.selectedFolders || []);
    setFolderInput('');
    onNotify(`Added folder "${data.folder?.name}"`);
  };

  const handleRemoveFolder = async (folderId: string) => {
    const next = selectedFolders.filter((f) => f.id !== folderId);
    setSelectedFolders(next);
    await fetch('/api/gdrive/config', {
      method: 'POST',
      headers: ADMIN_HEADERS,
      body: JSON.stringify({ selectedFolders: next }),
    });
  };

  const handleFetchVideos = async () => {
    setErrorMsg(null);
    setLoadingVideos(true);
    try {
      const res = await fetch('/api/gdrive/list-videos', {
        method: 'POST',
        headers: ADMIN_HEADERS,
        body: JSON.stringify({ folders: selectedFolders }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErrorMsg(data?.error || 'Failed to fetch videos.');
        return;
      }
      const list = Array.isArray(data.videos) ? data.videos : [];
      setVideos(list);
      setSelectedVideoIds(list.map((v: DriveVideoItem) => v.id));
      if (list.length === 0) {
        setErrorMsg('No video files found in the selected folders.');
      }
    } finally {
      setLoadingVideos(false);
    }
  };

  const handleImportSelected = async () => {
    const chosen = videos.filter((v) => selectedVideoIds.includes(v.id));
    if (chosen.length === 0) return;
    setErrorMsg(null);
    setImporting(true);
    try {
      const res = await fetch('/api/gdrive/import', {
        method: 'POST',
        headers: ADMIN_HEADERS,
        body: JSON.stringify({ files: chosen }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErrorMsg(data?.error || 'Import failed.');
        return;
      }
      if (data.config) {
        onImported(data.config);
      }
      onNotify(`Imported ${data.importedCount || chosen.length} film(s) from Google Drive`);
      setVideos([]);
      setSelectedVideoIds([]);
    } finally {
      setImporting(false);
    }
  };

  return (
    <div className="rounded-xl border border-[#27272A] bg-[#18181B] p-6">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className="flex w-full items-center justify-between gap-3 text-left cursor-pointer"
      >
        <div className="flex items-center gap-3">
          <HardDrive className="h-4 w-4 text-[#F59E0B] shrink-0" />
          <div>
            <h2 className="font-display text-xl text-[#FAFAFA]">
              Google Drive Sync
            </h2>
            <p className="mt-0.5 text-[11px] text-[#A1A1AA]">
              {connected
                ? `Connected (${authMode === 'oauth' ? connectedEmail || 'OAuth' : 'API Key'}) · ${selectedFolders.length} folder(s)`
                : 'Connect Drive & select multiple folders to import project videos'}
            </p>
          </div>
        </div>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-[#F59E0B] transition-transform duration-200 ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      {open && (
        <div className="mt-5 space-y-5 border-t border-[#27272A] pt-5">
          {errorMsg && (
            <div className="flex items-start gap-2 rounded-lg border border-[#EF4444]/40 bg-[#EF4444]/10 p-3 text-xs text-[#FCA5A5]">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Connection Section */}
          {!connected ? (
            <div className="space-y-4 rounded-xl border border-[#27272A] bg-[#09090B] p-4">
              <div className="text-[11px] uppercase tracking-[0.16em] text-[#F59E0B]">
                1. Connect Google Drive
              </div>

              <div className="space-y-2.5">
                {!hasOAuthClient && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={clientId}
                      onChange={(e) => setClientId(e.target.value)}
                      placeholder="Google OAuth Client ID"
                      className="rounded border border-[#27272A] bg-[#18181B] px-3 py-2 text-xs text-[#FAFAFA]"
                    />
                    <input
                      type="password"
                      value={clientSecret}
                      onChange={(e) => setClientSecret(e.target.value)}
                      placeholder="Google OAuth Client Secret"
                      className="rounded border border-[#27272A] bg-[#18181B] px-3 py-2 text-xs text-[#FAFAFA]"
                    />
                  </div>
                )}
                <button
                  type="button"
                  onClick={handleSaveCredentialsAndConnect}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-[#F59E0B] py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#09090B] hover:bg-[#D97706] transition-colors cursor-pointer"
                >
                  <HardDrive className="h-3.5 w-3.5" />
                  <span>Connect Google Drive (OAuth)</span>
                </button>
              </div>

              <div className="border-t border-[#27272A] pt-3 space-y-2">
                <div className="text-[10px] uppercase tracking-[0.14em] text-[#A1A1AA]">
                  Or use API Key for public/shared folders
                </div>
                <div className="flex gap-2">
                  <input
                    type="password"
                    value={apiKey}
                    onChange={(e) => setApiKey(e.target.value)}
                    placeholder="Google Drive API Key"
                    className="flex-1 rounded border border-[#27272A] bg-[#18181B] px-3 py-2 text-xs text-[#FAFAFA]"
                  />
                  <button
                    type="button"
                    onClick={handleSaveApiKey}
                    className="rounded border border-[#27272A] bg-[#18181B] px-3.5 py-2 text-xs font-medium text-[#FAFAFA] hover:border-[#F59E0B] cursor-pointer"
                  >
                    Save Key
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-between rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs">
              <span className="text-emerald-300">
                Connected ({authMode === 'oauth' ? connectedEmail || 'OAuth' : 'API Key'})
              </span>
              <button
                type="button"
                onClick={handleDisconnect}
                className="text-[11px] uppercase tracking-wider text-[#A1A1AA] hover:text-[#EF4444] cursor-pointer"
              >
                Disconnect
              </button>
            </div>
          )}

          {/* Multi-Folder Picker */}
          <div className="space-y-3 rounded-xl border border-[#27272A] bg-[#09090B] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[11px] uppercase tracking-[0.16em] text-[#F59E0B]">
                2. Select Multiple Folders ({selectedFolders.length})
              </span>
              {connected && authMode === 'oauth' && (
                <button
                  type="button"
                  onClick={handleBrowseFolders}
                  disabled={loadingFolders}
                  className="inline-flex items-center gap-1.5 text-[11px] text-[#FAFAFA] hover:text-[#F59E0B] cursor-pointer"
                >
                  <RefreshCw className={`h-3 w-3 ${loadingFolders ? 'animate-spin' : ''}`} />
                  <span>{loadingFolders ? 'Loading...' : 'Browse Drive Folders'}</span>
                </button>
              )}
            </div>

            {/* Paste any Drive folder URL or ID */}
            <div className="flex gap-2">
              <input
                type="text"
                value={folderInput}
                onChange={(e) => setFolderInput(e.target.value)}
                placeholder="Paste Google Drive folder URL or ID..."
                className="flex-1 rounded border border-[#27272A] bg-[#18181B] px-3 py-2 text-xs text-[#FAFAFA]"
              />
              <button
                type="button"
                onClick={() => handleAddFolder(folderInput)}
                className="inline-flex items-center gap-1.5 rounded border border-[#27272A] bg-[#18181B] px-3 py-2 text-xs text-[#FAFAFA] hover:border-[#F59E0B] cursor-pointer"
              >
                <FolderPlus className="h-3.5 w-3.5 text-[#F59E0B]" />
                <span>Add</span>
              </button>
            </div>

            {/* Browsed Drive Folders List */}
            {driveFolders.length > 0 && (
              <div className="max-h-40 overflow-y-auto space-y-1.5 rounded border border-[#27272A] bg-[#18181B] p-2">
                {driveFolders.map((folder) => {
                  const alreadyAdded = selectedFolders.some((f) => f.id === folder.id);
                  return (
                    <div
                      key={folder.id}
                      className="flex items-center justify-between gap-2 rounded px-2.5 py-1.5 text-xs hover:bg-[#09090B]"
                    >
                      <span className="truncate text-[#FAFAFA]">{folder.name}</span>
                      <button
                        type="button"
                        disabled={alreadyAdded}
                        onClick={() => handleAddFolder(folder.id, folder.name)}
                        className={`shrink-0 rounded px-2.5 py-1 text-[10px] uppercase tracking-wider ${
                          alreadyAdded
                            ? 'text-emerald-400'
                            : 'bg-[#F59E0B]/15 text-[#F59E0B] hover:bg-[#F59E0B] hover:text-[#09090B] cursor-pointer'
                        }`}
                      >
                        {alreadyAdded ? 'Added' : '+ Add'}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Selected Folders Chips */}
            {selectedFolders.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {selectedFolders.map((f) => (
                  <span
                    key={f.id}
                    className="inline-flex items-center gap-2 rounded-full border border-[#F59E0B]/40 bg-[#18181B] px-3 py-1 text-xs text-[#FAFAFA]"
                  >
                    <span className="truncate max-w-[180px]">{f.name}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveFolder(f.id)}
                      aria-label={`Remove folder ${f.name}`}
                      className="text-[#A1A1AA] hover:text-[#EF4444] cursor-pointer"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}

            <button
              type="button"
              disabled={!connected || selectedFolders.length === 0 || loadingVideos}
              onClick={handleFetchVideos}
              className="inline-flex w-full items-center justify-center gap-2 rounded-md border border-[#F59E0B]/60 bg-[#F59E0B]/15 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#F59E0B] hover:bg-[#F59E0B] hover:text-[#09090B] disabled:opacity-40 transition-colors cursor-pointer"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loadingVideos ? 'animate-spin' : ''}`} />
              <span>
                {loadingVideos
                  ? 'Scanning Selected Folders...'
                  : 'Fetch Videos from Selected Folders'}
              </span>
            </button>
          </div>

          {/* Fetched Videos List */}
          {videos.length > 0 && (
            <div className="space-y-3 rounded-xl border border-[#27272A] bg-[#09090B] p-4">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#FAFAFA] font-medium">
                  Found {videos.length} video(s)
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setSelectedVideoIds(
                      selectedVideoIds.length === videos.length
                        ? []
                        : videos.map((v) => v.id)
                    )
                  }
                  className="text-[11px] text-[#F59E0B] hover:underline cursor-pointer"
                >
                  {selectedVideoIds.length === videos.length ? 'Deselect All' : 'Select All'}
                </button>
              </div>

              <div className="max-h-48 overflow-y-auto space-y-2">
                {videos.map((v) => {
                  const checked = selectedVideoIds.includes(v.id);
                  return (
                    <label
                      key={v.id}
                      className="flex items-center justify-between gap-3 rounded-lg border border-[#27272A] bg-[#18181B] px-3 py-2 text-xs cursor-pointer"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() =>
                            setSelectedVideoIds((prev) =>
                              checked ? prev.filter((id) => id !== v.id) : [...prev, v.id]
                            )
                          }
                          className="accent-[#F59E0B]"
                        />
                        <div className="min-w-0">
                          <div className="truncate text-[#FAFAFA]">{v.name}</div>
                          <div className="text-[10px] text-[#A1A1AA] truncate">
                            Folder: {v.folderName}
                          </div>
                        </div>
                      </div>
                      {checked && <Check className="h-3.5 w-3.5 shrink-0 text-[#F59E0B]" />}
                    </label>
                  );
                })}
              </div>

              <button
                type="button"
                disabled={selectedVideoIds.length === 0 || importing}
                onClick={handleImportSelected}
                className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-[#F59E0B] py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#09090B] hover:bg-[#D97706] disabled:opacity-50 transition-colors cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" />
                <span>
                  {importing
                    ? 'Downloading & Importing...'
                    : `Import ${selectedVideoIds.length} Selected Video(s)`}
                </span>
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
