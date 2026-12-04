import React from 'react';
import { Archive, FileSignature, Globe, Mail, Send, Users } from 'lucide-react';
import type { DesktopFolderConfig } from '../data/desktopFolders';

interface FolderThumbnailProps {
  folder: DesktopFolderConfig;
  badgeCount?: number;
}

export const FolderThumbnail: React.FC<FolderThumbnailProps> = ({ folder, badgeCount }) => {
  const renderInner = () => {
    if (folder.thumbnailType === 'image' && folder.imageSrc) {
      return (
        <img
          src={folder.imageSrc}
          alt={folder.windowTitle}
          referrerPolicy="no-referrer"
          draggable={false}
          className="w-full h-full object-cover select-none"
        />
      );
    }

    if (folder.thumbnailType === 'clients') {
      return (
        <div className="w-full h-full bg-gradient-to-br from-[#F4F3EF] to-[#DCDAD3] flex flex-col items-center justify-center p-2 text-[#111111]">
          <Users className="w-6 h-6 text-[#111111]" strokeWidth={1.6} aria-hidden="true" />
          <span className="mt-1 text-[8px] font-semibold uppercase tracking-[0.18em] text-[#5B6059]">
            RUBRICA
          </span>
        </div>
      );
    }

    if (folder.thumbnailType === 'contracts') {
      return (
        <div className="w-full h-full bg-gradient-to-br from-[#1B1D1B] to-[#343833] flex flex-col items-center justify-center p-2 text-white">
          <FileSignature className="w-6 h-6 text-[#A3BAA0]" strokeWidth={1.6} aria-hidden="true" />
          <span className="mt-1 text-[8px] font-semibold uppercase tracking-[0.18em] text-neutral-300">
            FIRME
          </span>
        </div>
      );
    }

    if (folder.thumbnailType === 'gmail') {
      return (
        <div className="w-full h-full bg-white flex flex-col items-center justify-center p-2 text-[#111111]">
          <Mail className="w-6 h-6 text-[#5F745C]" strokeWidth={1.6} aria-hidden="true" />
          <span className="mt-1 text-[8px] font-semibold uppercase tracking-[0.18em] text-[#111111]">
            GMAIL
          </span>
        </div>
      );
    }

    if (folder.thumbnailType === 'telegram') {
      return (
        <div className="w-full h-full bg-gradient-to-br from-[#F6F8F5] to-[#E3EAE1] flex flex-col items-center justify-center p-2 text-[#111111]">
          <Send className="w-6 h-6 text-[#5F745C]" strokeWidth={1.7} aria-hidden="true" />
          <span className="mt-1 text-[8px] font-semibold uppercase tracking-[0.14em] text-[#3E4F3C]">
            @LUCAS
          </span>
        </div>
      );
    }

    if (folder.thumbnailType === 'site') {
      return (
        <div className="w-full h-full bg-[#111111] flex flex-col items-center justify-center p-2 text-white">
          <div className="font-display text-sm font-semibold tracking-[0.06em] leading-none">
            L<span className="text-[#8BA188]">&amp;</span>C
          </div>
          <Globe className="w-3.5 h-3.5 text-neutral-400 mt-1.5" strokeWidth={1.6} aria-hidden="true" />
        </div>
      );
    }

    return (
      <div className="w-full h-full bg-gradient-to-br from-[#E4E6E2] to-[#C8CCC5] flex flex-col items-center justify-center p-2 text-[#2A2D29]">
        <Archive className="w-6 h-6 text-[#2A2D29]" strokeWidth={1.6} aria-hidden="true" />
        <span className="mt-1 text-[8px] font-semibold uppercase tracking-[0.16em] text-[#4A4E48]">
          INFO
        </span>
      </div>
    );
  };

  return (
    <div className="relative w-[68px] h-[68px] sm:w-[74px] sm:h-[74px]">
      <div className="w-full h-full rounded-[6px] overflow-hidden shadow-[0_6px_18px_rgba(0,0,0,0.18)] ring-1 ring-black/15 bg-[#FAFBF9]">
        {renderInner()}
      </div>
      {typeof badgeCount === 'number' && badgeCount > 0 && (
        <span
          aria-hidden="true"
          className="absolute -top-1.5 -right-1.5 min-w-[20px] h-[20px] px-1 rounded-full bg-[#0066FF] text-white font-mono-tabular text-[10px] font-bold flex items-center justify-center shadow ring-2 ring-white/95"
        >
          {badgeCount}
        </span>
      )}
    </div>
  );
};
