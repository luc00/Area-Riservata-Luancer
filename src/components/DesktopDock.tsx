import React from 'react';
import {
  Archive,
  Calendar,
  FileSignature,
  FolderKanban,
  Globe,
  Inbox,
  Mail,
  Percent,
  Plus,
  Send,
  Sparkles,
  Users,
} from 'lucide-react';
import type { DesktopFolderId } from '../data/desktopFolders';

interface DesktopDockProps {
  openFolderId: DesktopFolderId | null;
  requestsBadgeCount: number;
  onOpenFolder: (folderId: DesktopFolderId) => void;
  onQuickNewRequest: () => void;
}

interface DockItem {
  id: string;
  label: string;
  folderId?: DesktopFolderId;
  onClick: () => void;
  icon: React.ReactNode;
  bgClass: string;
  badge?: number;
  hideOnMobile?: boolean;
}

export const DesktopDock: React.FC<DesktopDockProps> = ({
  openFolderId,
  requestsBadgeCount,
  onOpenFolder,
  onQuickNewRequest,
}) => {
  const mainApps: DockItem[] = [
    {
      id: 'dock-richieste',
      label: 'Richieste',
      folderId: 'richieste',
      onClick: () => onOpenFolder('richieste'),
      icon: <Inbox className="w-5 h-5 text-white" strokeWidth={1.8} aria-hidden="true" />,
      bgClass: 'bg-gradient-to-b from-[#232523] to-[#111111]',
      badge: requestsBadgeCount,
    },
    {
      id: 'dock-sconti',
      label: 'Sconti',
      folderId: 'sconti',
      onClick: () => onOpenFolder('sconti'),
      icon: <Percent className="w-5 h-5 text-white" strokeWidth={2} aria-hidden="true" />,
      bgClass: 'bg-gradient-to-b from-[#6F856B] to-[#4F634C]',
      hideOnMobile: true,
    },
    {
      id: 'dock-progetti',
      label: 'Progetti',
      folderId: 'progetti',
      onClick: () => onOpenFolder('progetti'),
      icon: <FolderKanban className="w-5 h-5 text-white" strokeWidth={1.8} aria-hidden="true" />,
      bgClass: 'bg-gradient-to-b from-[#2675FF] to-[#0055E5]',
    },
    {
      id: 'dock-clienti',
      label: 'Clienti',
      folderId: 'clienti',
      onClick: () => onOpenFolder('clienti'),
      icon: <Users className="w-5 h-5 text-[#111111]" strokeWidth={1.8} aria-hidden="true" />,
      bgClass: 'bg-gradient-to-b from-[#FFFFFF] to-[#E2E4DF] ring-1 ring-black/10',
      hideOnMobile: true,
    },
    {
      id: 'dock-contratti',
      label: 'Contratti',
      folderId: 'contratti',
      onClick: () => onOpenFolder('contratti'),
      icon: <FileSignature className="w-5 h-5 text-[#111111]" strokeWidth={1.8} aria-hidden="true" />,
      bgClass: 'bg-gradient-to-b from-[#FAF6E8] to-[#EAE1C3] ring-1 ring-black/10',
      hideOnMobile: true,
    },
    {
      id: 'dock-agenda',
      label: 'Agenda',
      folderId: 'agenda',
      onClick: () => onOpenFolder('agenda'),
      icon: <Calendar className="w-5 h-5 text-[#111111]" strokeWidth={1.8} aria-hidden="true" />,
      bgClass: 'bg-gradient-to-b from-[#FFF3AE] to-[#F2D149] ring-1 ring-black/10',
      hideOnMobile: true,
    },
    {
      id: 'dock-ai',
      label: 'Modelli AI',
      folderId: 'modelli_ai',
      onClick: () => onOpenFolder('modelli_ai'),
      icon: <Sparkles className="w-5 h-5 text-white" strokeWidth={1.8} aria-hidden="true" />,
      bgClass: 'bg-gradient-to-b from-[#3A3D39] to-[#1D1F1C]',
    },
    {
      id: 'dock-gmail',
      label: 'Gmail',
      folderId: 'gmail',
      onClick: () => onOpenFolder('gmail'),
      icon: <Mail className="w-5 h-5 text-[#5F745C]" strokeWidth={1.9} aria-hidden="true" />,
      bgClass: 'bg-gradient-to-b from-[#FFFFFF] to-[#F0F2EE] ring-1 ring-black/10',
      hideOnMobile: true,
    },
    {
      id: 'dock-telegram',
      label: 'Telegram',
      folderId: 'telegram',
      onClick: () => onOpenFolder('telegram'),
      icon: <Send className="w-5 h-5 text-[#5F745C]" strokeWidth={1.9} aria-hidden="true" />,
      bgClass: 'bg-gradient-to-b from-[#F6F9F5] to-[#DFEAE0] ring-1 ring-black/10',
      hideOnMobile: true,
    },
  ];

  const utilityApps: DockItem[] = [
    {
      id: 'dock-new',
      label: 'Nuova Richiesta',
      onClick: onQuickNewRequest,
      icon: <Plus className="w-5 h-5 text-white" strokeWidth={2.1} aria-hidden="true" />,
      bgClass: 'bg-gradient-to-b from-[#111111] to-[#2B2E2B]',
    },
    {
      id: 'dock-site',
      label: 'luancerco.it',
      folderId: 'sito_web',
      onClick: () => onOpenFolder('sito_web'),
      icon: <Globe className="w-5 h-5 text-[#0066FF]" strokeWidth={1.8} aria-hidden="true" />,
      bgClass: 'bg-gradient-to-b from-[#FFFFFF] to-[#E6EEF9] ring-1 ring-black/10',
    },
    {
      id: 'dock-archive',
      label: 'Archivio & Info',
      folderId: 'archivio_info',
      onClick: () => onOpenFolder('archivio_info'),
      icon: <Archive className="w-5 h-5 text-[#4A4E48]" strokeWidth={1.8} aria-hidden="true" />,
      bgClass: 'bg-gradient-to-b from-[#F1F2EF] to-[#CFD3CC] ring-1 ring-black/10',
    },
  ];

  const renderButton = (item: DockItem) => {
    const isActive = Boolean(item.folderId && openFolderId === item.folderId);
    return (
      <div
        key={item.id}
        className={`relative group flex-col items-center shrink-0 ${
          item.hideOnMobile ? 'hidden md:flex' : 'flex'
        }`}
      >
        {/* Desktop hover tooltip */}
        <span
          role="tooltip"
          className="hidden md:block pointer-events-none absolute -top-9 px-2 py-1 rounded-[4px] bg-[#111111]/90 text-white text-[10px] font-medium tracking-[0.04em] whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity shadow-sm"
        >
          {item.label}
        </span>

        <button
          type="button"
          onClick={item.onClick}
          aria-label={item.label}
          className={`relative w-11 h-11 rounded-[11px] flex items-center justify-center shadow-[0_3px_10px_rgba(0,0,0,0.16)] transition-transform duration-150 md:hover:-translate-y-1.5 md:hover:scale-110 active:scale-95 cursor-pointer ${item.bgClass}`}
        >
          {item.icon}
          {typeof item.badge === 'number' && item.badge > 0 && (
            <span className="absolute -top-1 -right-1 min-w-[17px] h-[17px] px-1 rounded-full bg-[#0066FF] text-white font-mono-tabular text-[10px] font-bold flex items-center justify-center ring-2 ring-white/90">
              {item.badge}
            </span>
          )}
        </button>

        <span
          aria-hidden="true"
          className={`mt-1 w-1 h-1 rounded-full transition-opacity ${
            isActive ? 'bg-[#111111] opacity-100' : 'opacity-0'
          }`}
        />
      </div>
    );
  };

  return (
    <nav
      aria-label="Dock rapido scrivania"
      className="fixed bottom-3 sm:bottom-5 left-1/2 -translate-x-1/2 z-30 max-w-[calc(100vw-1rem)]"
    >
      <div className="bg-white/65 backdrop-blur-xl border border-white/80 shadow-[0_12px_36px_rgba(0,0,0,0.15)] rounded-[20px] px-2.5 sm:px-3.5 pt-2 pb-1.5 flex items-center gap-1.5 sm:gap-2">
        {mainApps.map(renderButton)}

        <div
          aria-hidden="true"
          className="h-7 w-[1px] bg-black/15 mx-0.5 sm:mx-1 shrink-0"
        />

        {utilityApps.map(renderButton)}
      </div>
    </nav>
  );
};
