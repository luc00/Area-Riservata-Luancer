export type DesktopFolderId =
  | 'richieste'
  | 'sconti'
  | 'progetti'
  | 'clienti'
  | 'contratti'
  | 'agenda'
  | 'modelli_ai'
  | 'gmail'
  | 'telegram'
  | 'sito_web'
  | 'archivio_info';

export type ThumbnailVariant =
  | 'image'
  | 'clients'
  | 'contracts'
  | 'gmail'
  | 'telegram'
  | 'site'
  | 'archive';

export interface DesktopFolderConfig {
  id: DesktopFolderId;
  /** Etichetta mostrata sotto l'icona in stampatello (facile da modificare) */
  label: string;
  /** Titolo finestra quando la cartella viene aperta */
  windowTitle: string;
  /** Breve descrizione nella barra superiore della finestra */
  description: string;
  /** Posizione iniziale su Desktop (in % rispetto all'area utile del canvas) */
  xPercent: number;
  yPercent: number;
  /** Tipo di anteprima visiva */
  thumbnailType: ThumbnailVariant;
  /** Percorso immagine locale o personalizzata */
  imageSrc?: string;
}

export interface SiteExternalLinkItem {
  id: string;
  title: string;
  subtitle: string;
  url: string;
  tag: string;
}

export const AGENCY_DIRECT_CHANNELS = {
  gmailEmail: 'luancerandco@gmail.com',
  gmailLabel: 'LUANCERANDCO@GMAIL.COM',
  gmailInboxUrl: 'https://mail.google.com/mail/u/0/#inbox',
  telegramHandle: '@lucas_quixada_pinheiro',
  telegramDisplayHandle: '@LUCAS_QUIXADA_PINHEIRO',
  telegramUrl: 'https://t.me/lucas_quixada_pinheiro',
};

/**
 * CONFIGURAZIONE CENTRALE CARTELLE DESKTOP — LUANCER & CO.
 * Qui puoi modificare facilmente nomi, posizioni desktop (xPercent / yPercent)
 * e percorsi immagini di tutte le cartelle.
 */
export const DESKTOP_BACKDROP_IMAGE =
  '/src/assets/images/desktop_studio_backdrop_1796377790929.jpg';

export const TEMPLATE_CREDITS = {
  name: 'bychudy.com',
  url: 'https://www.bychudy.com/',
  note: 'Interfaccia spatial desktop ispirata al template creativo di bychudy.com.',
};

export const DESKTOP_FOLDERS: DesktopFolderConfig[] = [
  {
    id: 'richieste',
    label: 'RICHIESTE',
    windowTitle: 'RICHIESTE RICEVUTE',
    description: 'Richieste dal sito luancerco.it, stati lavoro, link consegna e azioni rapide.',
    xPercent: 18,
    yPercent: 20,
    thumbnailType: 'image',
    imageSrc: '/src/assets/images/folder_thumb_requests_1796377789939.jpg',
  },
  {
    id: 'sconti',
    label: 'SCONTI PACCHETTI',
    windowTitle: '% SCONTI SUI PACCHETTI',
    description: 'Promozioni attive sui 6 pacchetti ufficiali sincronizzate con luancerco.it.',
    xPercent: 34,
    yPercent: 16,
    thumbnailType: 'image',
    imageSrc: '/src/assets/images/folder_thumb_discounts_1796377790363.jpg',
  },
  {
    id: 'progetti',
    label: 'PROGETTI',
    windowTitle: 'PROGETTI ATTIVI',
    description: 'Incarichi in lavorazione, avanzamento, prezzi bloccati e link privati clienti.',
    xPercent: 52,
    yPercent: 24,
    thumbnailType: 'image',
    imageSrc: '/src/assets/images/folder_thumb_projects_1796377790175.jpg',
  },
  {
    id: 'clienti',
    label: 'CLIENTI',
    windowTitle: 'ANAGRAFICA CLIENTI',
    description: 'Rubrica contatti completa con chiamata rapida, WhatsApp, email e storico.',
    xPercent: 24,
    yPercent: 46,
    thumbnailType: 'clients',
  },
  {
    id: 'contratti',
    label: 'CONTRATTI',
    windowTitle: 'CONTRATTI DIGITALI',
    description: 'Contratti da inviare, inviati e firmati digitalmente collegati ai progetti.',
    xPercent: 43,
    yPercent: 49,
    thumbnailType: 'contracts',
  },
  {
    id: 'agenda',
    label: 'AGENDA',
    windowTitle: 'AGENDA STUDIO',
    description: 'Call conoscitive, revisioni, scadenze e consegne della settimana.',
    xPercent: 68,
    yPercent: 18,
    thumbnailType: 'image',
    imageSrc: '/src/assets/images/folder_thumb_studio_1796377790674.jpg',
  },
  {
    id: 'modelli_ai',
    label: 'MODELLI AI',
    windowTitle: 'ASSISTENTE AI',
    description: 'Generatore rapido di follow-up WhatsApp, bozze preventivo e riepiloghi brief.',
    xPercent: 63,
    yPercent: 48,
    thumbnailType: 'image',
    imageSrc: '/src/assets/images/folder_thumb_ai_1796377789454.jpg',
  },
  {
    id: 'gmail',
    label: 'GMAIL',
    windowTitle: 'GMAIL — LUANCERANDCO@GMAIL.COM',
    description: 'Accesso diretto a Gmail e invio email rapide ai contatti dello studio.',
    xPercent: 16,
    yPercent: 68,
    thumbnailType: 'gmail',
  },
  {
    id: 'telegram',
    label: 'TELEGRAM',
    windowTitle: 'TELEGRAM — @LUCAS_QUIXADA_PINHEIRO',
    description: 'Profilo diretto Telegram collegato a luancerco.it per risposte rapide.',
    xPercent: 35,
    yPercent: 70,
    thumbnailType: 'telegram',
  },
  {
    id: 'sito_web',
    label: 'LUANCERCO.IT',
    windowTitle: 'SITO & COLLEGAMENTI',
    description: 'Accessi diretti al sito pubblico luancerco.it e sincronizzazione live.',
    xPercent: 80,
    yPercent: 36,
    thumbnailType: 'site',
  },
  {
    id: 'archivio_info',
    label: 'ARCHIVIO & INFO',
    windowTitle: 'ARCHIVIO, NOTE & CREDITI',
    description: 'Richieste archiviate, layout desktop, sessione titolare e crediti template.',
    xPercent: 79,
    yPercent: 60,
    thumbnailType: 'archive',
  },
];

/**
 * LINK ESTERNI NELLA CARTELLA "LUANCERCO.IT"
 * Modifica o aggiungi qui URL pubblici o pagine rapide dello studio.
 */
export const LUANCER_SITE_LINKS: SiteExternalLinkItem[] = [
  {
    id: 'site-home',
    title: 'Homepage luancerco.it',
    subtitle: 'Sito pubblico ufficiale e vetrina dell’agenzia.',
    url: 'https://luancerco.it/',
    tag: 'Sito Pubblico',
  },
  {
    id: 'site-prezzi',
    title: 'Pacchetti & Prezzi Live',
    subtitle: 'Pagina pacchetti dove vengono mostrati gli sconti applicati da qui.',
    url: 'https://luancerco.it/prezzi',
    tag: 'Listino Live',
  },
  {
    id: 'site-contatti',
    title: 'Modulo Richiesta Contatto',
    subtitle: 'Modulo pubblico collegato in tempo reale alla cartella Richieste.',
    url: 'https://luancerco.it/contatti',
    tag: 'Lead Form',
  },
  {
    id: 'site-auth',
    title: 'Area Riservata Web Classica',
    subtitle: 'Versione desktop tradizionale di luancerco.it/auth.',
    url: 'https://luancerco.it/auth',
    tag: 'Pannello Web',
  },
];
