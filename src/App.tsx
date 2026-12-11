import { useCallback, useEffect, useState } from 'react';
import { WifiOff } from 'lucide-react';
import { agencyRepository } from './data/agencyRepository';
import {
  DESKTOP_FOLDERS,
  type DesktopFolderId,
} from './data/desktopFolders';
import {
  createIncaricoFromRequestLive,
  fetchLiveAgencyData,
  insertRequestLive,
  savePackageDiscountLive,
  subscribeToLuancerRealtime,
  updateIncaricoStatusLive,
  updateRequestDeliveryLinkLive,
  updateRequestStatusLive,
} from './data/luancerSupabaseService';
import { useOnlineStatus } from './hooks/useOnlineStatus';
import { DEFAULT_PACKAGES } from './lib/pricing';
import { ALLOWED_OWNER_EMAIL, supabase } from './lib/supabaseClient';
import type {
  AgencyProject,
  AgencyStoreState,
  AgendaEvent,
  ClientRequest,
  ContractStatus,
  PackageId,
  RequestStatus,
} from './types/agency';
import { AccessGate } from './components/AccessGate';
import { AgendaView } from './components/AgendaView';
import { AiModelsView } from './components/AiModelsView';
import { ClientsView } from './components/ClientsView';
import { ContractsView } from './components/ContractsView';
import { DesktopCanvas, type FolderPositionMap } from './components/DesktopCanvas';
import { DesktopDock } from './components/DesktopDock';
import { DiscountsPanel } from './components/DiscountsPanel';
import { FolderWindow } from './components/FolderWindow';
import { Header } from './components/Header';
import { NewRequestModal } from './components/NewRequestModal';
import { ProjectsView } from './components/ProjectsView';
import { RequestsView } from './components/RequestsView';
import {
  GmailFolderContent,
  TelegramFolderContent,
} from './components/DirectChannelsFolders';
import {
  ArchiveAndInfoFolderContent,
  SiteLinksFolderContent,
} from './components/SiteAndArchiveFolders';

const DESKTOP_POSITIONS_KEY = 'luancer_desktop_positions_v1';

function loadSavedPositions(): FolderPositionMap {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(DESKTOP_POSITIONS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as FolderPositionMap;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function createEmptyStore(): AgencyStoreState {
  return {
    packages: DEFAULT_PACKAGES.map((pkg) => ({ ...pkg })),
    requests: [],
    projects: [],
    clients: [],
    contracts: [],
    agenda: agencyRepository.loadAgenda(),
    lastSyncedAt: new Date().toISOString(),
  };
}

export default function App() {
  const [store, setStore] = useState<AgencyStoreState>(createEmptyStore);
  const [selectedFolderId, setSelectedFolderId] = useState<DesktopFolderId | null>(
    'richieste'
  );
  const [openFolderId, setOpenFolderId] = useState<DesktopFolderId | null>(null);
  const [folderPositions, setFolderPositions] =
    useState<FolderPositionMap>(loadSavedPositions);
  const [isQuickNewRequestOpen, setIsQuickNewRequestOpen] = useState(false);

  const [authStatus, setAuthStatus] = useState<'checking' | 'locked' | 'authenticated'>(
    'checking'
  );
  const [authError, setAuthError] = useState('');
  const [sessionEmail, setSessionEmail] = useState<string | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [aiRequestId, setAiRequestId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const isOnline = useOnlineStatus();

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? null : curr));
    }, 3000);
  }, []);

  const syncFromLiveSite = useCallback(async () => {
    setIsSyncing(true);
    setSyncError(null);
    try {
      const liveData = await fetchLiveAgencyData([]);
      setStore((prev) => ({
        ...liveData,
        agenda: prev.agenda,
      }));
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Errore sincronizzazione luancerco.it';
      setSyncError(message);
      showToast(message);
    } finally {
      setIsSyncing(false);
    }
  }, [showToast]);

  // Mandatory owner authentication check for luancerco.it
  useEffect(() => {
    let active = true;

    const applySession = async (email: string | null) => {
      if (!active) return;
      if (!email) {
        setSessionEmail(null);
        setAuthStatus('locked');
        return;
      }

      if (email.toLowerCase() !== ALLOWED_OWNER_EMAIL) {
        await supabase.auth.signOut();
        if (!active) return;
        setSessionEmail(null);
        setAuthError('Accesso non autorizzato: area riservata esclusivamente al titolare.');
        setAuthStatus('locked');
        return;
      }

      setAuthError('');
      setSessionEmail(email);
      setAuthStatus('authenticated');
    };

    supabase.auth.getSession().then(({ data }) => {
      void applySession(data.session?.user?.email ?? null);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      void applySession(session?.user?.email ?? null);
    });

    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  // Load & subscribe to live luancerco.it data once authenticated
  useEffect(() => {
    if (authStatus !== 'authenticated' || !sessionEmail) {
      return;
    }

    void syncFromLiveSite();
    const unsubscribeRealtime = subscribeToLuancerRealtime(() => {
      void syncFromLiveSite();
    });
    return unsubscribeRealtime;
  }, [authStatus, sessionEmail, syncFromLiveSite]);

  const commitLocalStore = (updater: (prev: AgencyStoreState) => AgencyStoreState) => {
    setStore((prev) => {
      const next = updater(prev);
      agencyRepository.saveState(next);
      return next;
    });
  };

  const handleUpdateFolderPosition = (
    id: DesktopFolderId,
    xPercent: number,
    yPercent: number
  ) => {
    setFolderPositions((prev) => {
      const next = { ...prev, [id]: { xPercent, yPercent } };
      try {
        window.localStorage.setItem(DESKTOP_POSITIONS_KEY, JSON.stringify(next));
      } catch {
        // ignore storage quota
      }
      return next;
    });
  };

  const handleResetDesktopLayout = () => {
    setFolderPositions({});
    try {
      window.localStorage.removeItem(DESKTOP_POSITIONS_KEY);
    } catch {
      // ignore storage failure
    }
    showToast('Disposizione icone ripristinata.');
  };

  const handleOpenFolder = (folderId: DesktopFolderId) => {
    setSelectedFolderId(folderId);
    setOpenFolderId(folderId);
  };

  const handleSaveDiscount = async (packageId: PackageId, discountPercent: number) => {
    commitLocalStore((prev) => ({
      ...prev,
      packages: prev.packages.map((pkg) =>
        pkg.id === packageId ? { ...pkg, discountPercent } : pkg
      ),
    }));

    try {
      await savePackageDiscountLive(packageId, discountPercent);
      showToast('Sconto aggiornato su luancerco.it.');
      void syncFromLiveSite();
    } catch (err: unknown) {
      showToast(
        err instanceof Error
          ? `Errore salvataggio su luancerco.it: ${err.message}`
          : 'Errore salvataggio sconto.'
      );
    }
  };

  const handleUpdateRequestStatus = async (requestId: string, status: RequestStatus) => {
    commitLocalStore((prev) => ({
      ...prev,
      requests: prev.requests.map((r) => (r.id === requestId ? { ...r, status } : r)),
    }));

    try {
      await updateRequestStatusLive(requestId, status);
      showToast('Stato aggiornato su luancerco.it.');
    } catch (err: unknown) {
      showToast(
        err instanceof Error
          ? `Errore aggiornamento stato: ${err.message}`
          : 'Errore aggiornamento stato.'
      );
    }
  };

  const handleSaveDeliveryLink = async (requestId: string, deliveryLink: string) => {
    commitLocalStore((prev) => ({
      ...prev,
      requests: prev.requests.map((r) =>
        r.id === requestId ? { ...r, deliveryLink } : r
      ),
    }));

    try {
      await updateRequestDeliveryLinkLive(requestId, deliveryLink);
      showToast('Link consegna salvato su luancerco.it.');
    } catch (err: unknown) {
      showToast(
        err instanceof Error
          ? `Errore salvataggio link: ${err.message}`
          : 'Errore salvataggio link.'
      );
    }
  };

  const handleAddRequest = async (newReq: ClientRequest) => {
    try {
      await insertRequestLive(newReq);
      await syncFromLiveSite();
      showToast('Richiesta inviata al database di luancerco.it.');
    } catch (err: unknown) {
      showToast(
        err instanceof Error
          ? `Errore salvataggio richiesta: ${err.message}`
          : 'Errore salvataggio richiesta.'
      );
    }
  };

  const handleConvertToProject = async (req: ClientRequest) => {
    if (req.convertedProjectId) return;

    try {
      await createIncaricoFromRequestLive(req, store.packages);
      await syncFromLiveSite();
      showToast(`Incarico creato su luancerco.it per ${req.clientName}.`);
    } catch (err: unknown) {
      showToast(
        err instanceof Error
          ? `Errore creazione incarico: ${err.message}`
          : 'Errore creazione incarico.'
      );
    }
  };

  const handleGenerateAiReply = (req: ClientRequest) => {
    setAiRequestId(req.id);
    handleOpenFolder('modelli_ai');
  };

  const handleUpdateProject = async (
    projectId: string,
    patch: Partial<AgencyProject>
  ) => {
    commitLocalStore((prev) => ({
      ...prev,
      projects: prev.projects.map((p) => (p.id === projectId ? { ...p, ...patch } : p)),
    }));

    if (patch.status) {
      try {
        await updateIncaricoStatusLive(projectId, patch.status);
        showToast('Stato progetto aggiornato su luancerco.it.');
      } catch (err: unknown) {
        showToast(
          err instanceof Error
            ? `Errore aggiornamento progetto: ${err.message}`
            : 'Errore aggiornamento progetto.'
        );
      }
    }
  };

  const handleUpdateContractStatus = (contractId: string, status: ContractStatus) => {
    commitLocalStore((prev) => ({
      ...prev,
      contracts: prev.contracts.map((c) =>
        c.id === contractId ? { ...c, status, updatedAt: new Date().toISOString() } : c
      ),
    }));
  };

  const handleToggleAgendaEvent = (eventId: string) => {
    commitLocalStore((prev) => ({
      ...prev,
      agenda: prev.agenda.map((ev) =>
        ev.id === eventId ? { ...ev, completed: !ev.completed } : ev
      ),
    }));
  };

  const handleAddAgendaEvent = (ev: AgendaEvent) => {
    commitLocalStore((prev) => ({
      ...prev,
      agenda: [ev, ...prev.agenda],
    }));
    showToast('Appuntamento aggiunto in agenda.');
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setSessionEmail(null);
    setStore(createEmptyStore());
    setOpenFolderId(null);
    setAuthError('');
    setAuthStatus('locked');
  };

  if (authStatus === 'checking') {
    return (
      <div className="min-h-screen bg-[#F1F1EF] flex items-center justify-center p-4">
        <div className="text-center space-y-2">
          <div className="font-display text-2xl font-semibold tracking-[0.06em] text-[#111111]">
            LUANCER <span className="text-[#5F745C]">&amp; CO.</span>
          </div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#5B6059]">
            Verifica accesso in corso...
          </p>
        </div>
      </div>
    );
  }

  if (authStatus !== 'authenticated') {
    return (
      <AccessGate
        externalError={authError}
        onAuthenticated={(email) => {
          setAuthError('');
          setSessionEmail(email);
          setAuthStatus('authenticated');
          setSelectedFolderId('richieste');
        }}
      />
    );
  }

  const activeFolder =
    DESKTOP_FOLDERS.find((folder) => folder.id === openFolderId) ?? null;
  const archivedRequests = store.requests.filter((r) => r.status === 'archiviata');

  return (
    <div className="min-h-screen bg-[#F1F1EF] text-[#111111] flex flex-col">
      <Header
        isSyncing={isSyncing}
        onSyncNow={() => void syncFromLiveSite()}
        onLogout={handleLogout}
        onLogoClick={() => setOpenFolderId(null)}
      />

      {!isOnline && (
        <div
          role="status"
          className="relative z-20 bg-[#111111] text-white text-xs px-4 py-1.5 flex items-center justify-center gap-2"
        >
          <WifiOff className="w-3.5 h-3.5 text-[#D7C38A]" aria-hidden="true" />
          <span>Modalità offline attiva — I dati locali sono salvati sul dispositivo.</span>
        </div>
      )}

      <DesktopCanvas
        selectedFolderId={selectedFolderId}
        folderPositions={folderPositions}
        onUpdatePosition={handleUpdateFolderPosition}
        onSelectAndOpenFolder={handleOpenFolder}
        onClearSelection={() => setSelectedFolderId(null)}
        badges={{
          richieste: store.requests.length,
          progetti: store.projects.length,
          agenda: store.agenda.filter((a) => !a.completed).length,
          contratti: store.contracts.filter((c) => c.status !== 'firmato').length,
        }}
      />

      <DesktopDock
        openFolderId={openFolderId}
        requestsBadgeCount={store.requests.length}
        onOpenFolder={handleOpenFolder}
        onQuickNewRequest={() => setIsQuickNewRequestOpen(true)}
      />

      <FolderWindow folder={activeFolder} onClose={() => setOpenFolderId(null)}>
        {openFolderId === 'richieste' && (
          <RequestsView
            requests={store.requests}
            packages={store.packages}
            isSyncing={isSyncing}
            syncError={syncError}
            onSyncNow={() => void syncFromLiveSite()}
            onSaveDiscount={handleSaveDiscount}
            onUpdateStatus={handleUpdateRequestStatus}
            onSaveDeliveryLink={handleSaveDeliveryLink}
            onAddRequest={handleAddRequest}
            onConvertToProject={handleConvertToProject}
            onGenerateAiReply={handleGenerateAiReply}
          />
        )}

        {openFolderId === 'sconti' && (
          <DiscountsPanel
            packages={store.packages}
            onSaveDiscount={handleSaveDiscount}
            defaultExpanded
            hideToggleHeader
          />
        )}

        {openFolderId === 'progetti' && (
          <ProjectsView projects={store.projects} onUpdateProject={handleUpdateProject} />
        )}

        {openFolderId === 'clienti' && (
          <ClientsView
            clients={store.clients}
            requests={store.requests}
            projects={store.projects}
          />
        )}

        {openFolderId === 'contratti' && (
          <ContractsView
            contracts={store.contracts}
            onUpdateContractStatus={handleUpdateContractStatus}
          />
        )}

        {openFolderId === 'agenda' && (
          <AgendaView
            events={store.agenda}
            onToggleEvent={handleToggleAgendaEvent}
            onAddEvent={handleAddAgendaEvent}
          />
        )}

        {openFolderId === 'modelli_ai' && (
          <AiModelsView
            requests={store.requests}
            packages={store.packages}
            preselectedRequestId={aiRequestId}
          />
        )}

        {openFolderId === 'gmail' && (
          <GmailFolderContent requests={store.requests} />
        )}

        {openFolderId === 'telegram' && <TelegramFolderContent />}

        {openFolderId === 'sito_web' && (
          <SiteLinksFolderContent
            sessionEmail={sessionEmail}
            isSyncing={isSyncing}
            lastSyncedAt={store.lastSyncedAt}
            onSyncNow={() => void syncFromLiveSite()}
          />
        )}

        {openFolderId === 'archivio_info' && (
          <ArchiveAndInfoFolderContent
            archivedRequests={archivedRequests}
            onReopenRequest={(id, status) => {
              void handleUpdateRequestStatus(id, status);
            }}
            onResetDesktopLayout={handleResetDesktopLayout}
            onLogout={handleLogout}
          />
        )}
      </FolderWindow>

      <NewRequestModal
        isOpen={isQuickNewRequestOpen}
        packages={store.packages}
        onClose={() => setIsQuickNewRequestOpen(false)}
        onCreateRequest={(newReq) => {
          void handleAddRequest(newReq);
          handleOpenFolder('richieste');
        }}
      />

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-24 left-1/2 -translate-x-1/2 z-50 max-w-sm w-[calc(100%-2rem)] bg-[#111111] text-white text-xs font-medium px-4 py-3 rounded-[6px] shadow-lg text-center"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
