import React, { useRef, useState } from 'react';
import {
  DESKTOP_BACKDROP_IMAGE,
  DESKTOP_FOLDERS,
  type DesktopFolderConfig,
  type DesktopFolderId,
} from '../data/desktopFolders';
import { FolderThumbnail } from './FolderThumbnail';

export interface FolderPositionMap {
  [id: string]: { xPercent: number; yPercent: number };
}

interface DesktopCanvasProps {
  selectedFolderId: DesktopFolderId | null;
  folderPositions: FolderPositionMap;
  onUpdatePosition: (id: DesktopFolderId, xPercent: number, yPercent: number) => void;
  onSelectAndOpenFolder: (id: DesktopFolderId) => void;
  onClearSelection: () => void;
  badges: Partial<Record<DesktopFolderId, number>>;
}

export const DesktopCanvas: React.FC<DesktopCanvasProps> = ({
  selectedFolderId,
  folderPositions,
  onUpdatePosition,
  onSelectAndOpenFolder,
  onClearSelection,
  badges,
}) => {
  const canvasRef = useRef<HTMLDivElement | null>(null);
  const dragStateRef = useRef<{
    id: DesktopFolderId;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
    moved: boolean;
  } | null>(null);
  const [draggingId, setDraggingId] = useState<DesktopFolderId | null>(null);

  const getPosition = (folder: DesktopFolderConfig) => {
    return (
      folderPositions[folder.id] ?? {
        xPercent: folder.xPercent,
        yPercent: folder.yPercent,
      }
    );
  };

  const handlePointerDown = (
    e: React.PointerEvent<HTMLButtonElement>,
    folder: DesktopFolderConfig
  ) => {
    if (e.button !== 0) return;
    e.stopPropagation();
    const pos = getPosition(folder);
    dragStateRef.current = {
      id: folder.id,
      startX: e.clientX,
      startY: e.clientY,
      origX: pos.xPercent,
      origY: pos.yPercent,
      moved: false,
    };
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Synthetic or touch-emulated pointer events may not have an active capturable pointerId
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    const drag = dragStateRef.current;
    const container = canvasRef.current;
    if (!drag || !container) return;

    const dx = e.clientX - drag.startX;
    const dy = e.clientY - drag.startY;
    if (!drag.moved && Math.hypot(dx, dy) < 6) return;

    drag.moved = true;
    setDraggingId(drag.id);
    const rect = container.getBoundingClientRect();
    const nextX = Math.min(90, Math.max(8, drag.origX + (dx / rect.width) * 100));
    const nextY = Math.min(74, Math.max(10, drag.origY + (dy / rect.height) * 100));
    onUpdatePosition(drag.id, nextX, nextY);
  };

  const didHandlePointerUpRef = useRef(false);
  const suppressNextClickRef = useRef(false);

  const handlePointerUp = (
    e: React.PointerEvent<HTMLButtonElement>,
    folderId: DesktopFolderId
  ) => {
    const drag = dragStateRef.current;
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // ignore if pointer already released
    }
    dragStateRef.current = null;
    setDraggingId(null);

    if (!drag || !drag.moved) {
      didHandlePointerUpRef.current = true;
      suppressNextClickRef.current = false;
      onSelectAndOpenFolder(folderId);
    } else {
      didHandlePointerUpRef.current = false;
      suppressNextClickRef.current = true;
    }
  };

  return (
    <div
      className="relative flex-1 w-full overflow-x-hidden md:overflow-hidden bg-[#F1F1EF]"
      onClick={onClearSelection}
    >
      {/* Centered soft blurred creative studio backdrop (matching bychudy.com visual mood) */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 flex items-center justify-center overflow-hidden bg-[#F1F1EF]"
      >
        <img
          src={DESKTOP_BACKDROP_IMAGE}
          alt=""
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-center opacity-85 scale-105 blur-[1.5px] select-none"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#F1F1EF]/35 via-transparent to-[#F1F1EF]/55" />
      </div>

      {/* DESKTOP VIEW: Spatial draggable canvas */}
      <div
        ref={canvasRef}
        className="hidden md:block relative z-10 w-full h-[calc(100dvh-2.75rem)] min-h-[620px]"
        data-testid="desktop-spatial-canvas"
      >
        {DESKTOP_FOLDERS.map((folder) => {
          const pos = getPosition(folder);
          const isSelected = selectedFolderId === folder.id;
          const isDragging = draggingId === folder.id;
          const badgeCount = badges[folder.id];

          return (
            <button
              key={folder.id}
              type="button"
              data-testid={`desktop-folder-${folder.id}`}
              style={{
                left: `${pos.xPercent}%`,
                top: `${pos.yPercent}%`,
                transform: 'translate(-50%, -50%)',
              }}
              onPointerDown={(e) => handlePointerDown(e, folder)}
              onPointerMove={handlePointerMove}
              onPointerUp={(e) => handlePointerUp(e, folder.id)}
              onClick={(e) => {
                e.stopPropagation();
                if (suppressNextClickRef.current) {
                  suppressNextClickRef.current = false;
                  return;
                }
                if (didHandlePointerUpRef.current) {
                  didHandlePointerUpRef.current = false;
                  return;
                }
                onSelectAndOpenFolder(folder.id);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelectAndOpenFolder(folder.id);
                }
              }}
              className={`group absolute flex flex-col items-center gap-1.5 p-1 rounded-[8px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0066FF] select-none touch-none ${
                isDragging ? 'z-30 cursor-grabbing scale-105' : 'z-10 cursor-pointer'
              }`}
            >
              <div
                className={`p-1.5 rounded-[8px] transition-colors ${
                  isSelected
                    ? 'bg-black/20 ring-1 ring-black/15 backdrop-blur-[2px]'
                    : 'group-hover:bg-black/10'
                }`}
              >
                <FolderThumbnail folder={folder} badgeCount={badgeCount} />
              </div>

              <span
                className={`px-2 py-0.5 rounded-[3px] text-[10px] font-bold uppercase tracking-[0.07em] leading-tight whitespace-nowrap transition-colors ${
                  isSelected
                    ? 'bg-[#0066FF] text-white shadow-sm'
                    : 'bg-white/85 backdrop-blur-sm text-[#111111] shadow-[0_2px_6px_rgba(0,0,0,0.08)] ring-1 ring-black/5 group-hover:bg-white'
                }`}
              >
                {folder.label}
              </span>
            </button>
          );
        })}
      </div>

      {/* MOBILE VIEW: Clean one-handed responsive 3-col folder grid */}
      <div
        className="md:hidden relative z-10 px-4 pt-5 pb-28 max-w-lg mx-auto"
        data-testid="mobile-folder-grid"
      >
        <div className="grid grid-cols-2 min-[360px]:grid-cols-3 gap-x-3 gap-y-6">
          {DESKTOP_FOLDERS.map((folder) => {
            const isSelected = selectedFolderId === folder.id;
            const badgeCount = badges[folder.id];

            return (
              <button
                key={folder.id}
                type="button"
                data-testid={`mobile-folder-${folder.id}`}
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectAndOpenFolder(folder.id);
                }}
                className="min-h-[96px] flex flex-col items-center justify-start gap-1.5 p-1.5 rounded-[8px] active:scale-95 transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0066FF] cursor-pointer"
              >
                <div
                  className={`p-1.5 rounded-[8px] transition-colors ${
                    isSelected
                      ? 'bg-black/20 ring-1 ring-black/15 backdrop-blur-[2px]'
                      : 'bg-white/25 backdrop-blur-[1px]'
                  }`}
                >
                  <FolderThumbnail folder={folder} badgeCount={badgeCount} />
                </div>

                <span
                  className={`max-w-full px-1.5 py-0.5 rounded-[3px] text-[10px] font-bold uppercase tracking-[0.05em] leading-tight text-center ${
                    isSelected
                      ? 'bg-[#0066FF] text-white shadow-sm'
                      : 'text-[#111111] bg-white/75 backdrop-blur-sm shadow-xs'
                  }`}
                >
                  {folder.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
