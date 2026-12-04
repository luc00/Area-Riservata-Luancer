import React, { useState } from 'react';
import { Calendar, Check, Copy, Lock } from 'lucide-react';
import type { AgencyProject, ProjectStatus } from '../types/agency';
import { formatEuro } from '../lib/pricing';
import { LUANCER_SITE_ORIGIN } from '../lib/supabaseClient';

interface ProjectsViewProps {
  projects: AgencyProject[];
  onUpdateProject: (projectId: string, patch: Partial<AgencyProject>) => void;
}

const PROJECT_STATUS_LABELS: Record<ProjectStatus, string> = {
  in_corso: 'In corso',
  revisione: 'In revisione',
  pronto_consegna: 'Pronto consegna',
  consegnato: 'Consegnato',
};

const PROJECT_STATUS_STYLE: Record<ProjectStatus, string> = {
  in_corso: 'bg-[#111111] text-white border-[#111111]',
  revisione: 'bg-[#F5EEDB] text-[#6E5211] border-[#D7C38A]',
  pronto_consegna: 'bg-[#E3ECE3] text-[#2F4A2D] border-[#AEC4AE]',
  consegnato: 'bg-[#5F745C] text-white border-[#5F745C]',
};

export const ProjectsView: React.FC<ProjectsViewProps> = ({ projects, onUpdateProject }) => {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopyPrivateLink = async (project: AgencyProject) => {
    if (!project.accessToken) return;
    const url = `${LUANCER_SITE_ORIGIN}/progetto/${project.accessToken}`;
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      // ignore clipboard errors
    }
    setCopiedId(project.id);
    window.setTimeout(() => setCopiedId((c) => (c === project.id ? null : c)), 1800);
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-lg sm:text-xl font-semibold uppercase tracking-[0.14em] text-[#111111]">
          PROGETTI ATTIVI
        </h1>
        <p className="text-sm text-[#4A4E48] mt-1">
          {projects.length}{' '}
          {projects.length === 1 ? 'progetto in lavorazione' : 'progetti in lavorazione'}. I
          prezzi bloccati restano invariati rispetto alle nuove promozioni.
        </p>
      </div>

      {projects.length === 0 ? (
        <div className="bg-[#FAFBF9] border border-[#D0D3CE] rounded-[4px] p-8 text-center">
          <p className="text-sm font-medium text-[#111111]">Nessun progetto attivo al momento.</p>
          <p className="text-xs text-[#5B6059] mt-1">
            Converti una richiesta ricevuta in progetto per iniziare il tracciamento.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5" data-testid="projects-list">
          {projects.map((project) => (
            <article
              key={project.id}
              className="bg-[#FAFBF9] border border-[#D0D3CE] rounded-[4px] p-4 sm:p-5 flex flex-col justify-between gap-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="text-base font-semibold text-[#111111] leading-snug">
                    {project.title}
                  </h2>
                  <div className="mt-1 flex flex-wrap items-center gap-x-2 text-xs text-[#5B6059]">
                    <span>{project.clientName}</span>
                    <span aria-hidden="true">&middot;</span>
                    <span className="uppercase tracking-[0.08em] font-medium text-[#3A3D39]">
                      {project.packageName}
                    </span>
                  </div>
                </div>

                <label htmlFor={`prj-status-${project.id}`} className="sr-only">
                  Stato consegna {project.title}
                </label>
                <select
                  id={`prj-status-${project.id}`}
                  value={project.status}
                  onChange={(e) =>
                    onUpdateProject(project.id, { status: e.target.value as ProjectStatus })
                  }
                  className={`min-h-[40px] px-2.5 text-[11px] font-semibold uppercase tracking-[0.12em] border rounded-[3px] cursor-pointer shrink-0 ${
                    PROJECT_STATUS_STYLE[project.status]
                  }`}
                >
                  {(Object.keys(PROJECT_STATUS_LABELS) as ProjectStatus[]).map((key) => (
                    <option key={key} value={key} className="bg-white text-[#111111]">
                      {PROJECT_STATUS_LABELS[key]}
                    </option>
                  ))}
                </select>
              </div>

              {/* Progress Bar */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="uppercase tracking-[0.12em] font-semibold text-[#5B6059] text-[10px]">
                    Avanzamento Lavori
                  </span>
                  <span className="font-mono-tabular font-semibold text-[#111111]">
                    {project.progress}%
                  </span>
                </div>
                <div className="w-full h-2.5 bg-[#E6E8E5] rounded-[2px] overflow-hidden">
                  <div
                    className="h-full bg-[#111111] transition-all duration-200"
                    style={{ width: `${project.progress}%` }}
                  />
                </div>
                <div className="flex items-center justify-between gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateProject(project.id, {
                        progress: Math.max(0, project.progress - 10),
                      })
                    }
                    className="min-h-[40px] px-3 bg-white border border-[#D0D3CE] hover:border-[#111111] text-xs font-mono-tabular font-semibold rounded-[3px] cursor-pointer"
                    aria-label={`Riduci avanzamento per ${project.title}`}
                  >
                    -10%
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateProject(project.id, {
                        progress: Math.min(100, project.progress + 10),
                      })
                    }
                    className="min-h-[40px] px-3 bg-white border border-[#D0D3CE] hover:border-[#111111] text-xs font-mono-tabular font-semibold rounded-[3px] cursor-pointer"
                    aria-label={`Aumenta avanzamento per ${project.title}`}
                  >
                    +10%
                  </button>
                </div>
              </div>

              {project.accessToken && (
                <div className="bg-white border border-[#D0D3CE] rounded-[3px] p-2.5 flex items-center justify-between gap-2 text-xs">
                  <span className="truncate text-[#5B6059] font-mono-tabular">
                    luancerco.it/progetto/{project.accessToken}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopyPrivateLink(project)}
                    className="min-h-[36px] px-2.5 bg-[#FAFBF9] border border-[#D0D3CE] hover:border-[#111111] text-[10px] font-semibold uppercase tracking-[0.12em] rounded-[3px] flex items-center gap-1 shrink-0 cursor-pointer"
                  >
                    {copiedId === project.id ? (
                      <>
                        <Check className="w-3 h-3 text-[#5F745C]" aria-hidden="true" />
                        <span>Copiato</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" aria-hidden="true" />
                        <span>Link cliente</span>
                      </>
                    )}
                  </button>
                </div>
              )}

              {/* Footer: Locked price & delivery date */}
              <div className="pt-3 border-t border-[#E0E2DD] flex items-center justify-between text-xs">
                <div className="flex items-center gap-1.5 text-[#111111]">
                  <Lock className="w-3.5 h-3.5 text-[#5F745C]" aria-hidden="true" />
                  <span className="text-[#5B6059]">Prezzo bloccato:</span>
                  <span className="font-mono-tabular font-semibold">
                    {formatEuro(project.lockedPrice)}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 text-[#4A4E48] font-mono-tabular">
                  <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{project.deliveryDate}</span>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};
