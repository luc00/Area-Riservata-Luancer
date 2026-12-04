export type PackageId =
  | 'landing_campagna'
  | 'sito_professionista'
  | 'sito_aziendale'
  | 'sito_prenotazioni'
  | 'ecommerce_start'
  | 'ecommerce_growth';

export interface AgencyPackage {
  id: PackageId;
  name: string;
  sitePackageName?: string;
  basePrice: number;
  discountPercent: number;
  deliveryDays: string;
  summary: string;
}

export type RequestStatus =
  | 'nuova'
  | 'in_valutazione'
  | 'preventivo_inviato'
  | 'accettata'
  | 'archiviata';

export interface ClientRequest {
  id: string;
  clientName: string;
  companyName?: string;
  email: string;
  phone: string;
  packageId: PackageId;
  packageName: string;
  appliedPrice: number;
  discountPercentAtRequest: number;
  status: RequestStatus;
  source: 'luancerco.it' | 'whatsapp' | 'referral';
  sourcePage?: string;
  desiredDate?: string;
  deliveryLink?: string;
  notes: string;
  createdAt: string;
  convertedProjectId?: string;
}

export type ProjectStatus =
  | 'in_corso'
  | 'revisione'
  | 'pronto_consegna'
  | 'consegnato';

export interface AgencyProject {
  id: string;
  title: string;
  clientId: string;
  clientName: string;
  clientEmail?: string;
  packageId: PackageId;
  packageName: string;
  lockedPrice: number;
  progress: number;
  status: ProjectStatus;
  deliveryDate: string;
  requestId?: string;
  accessToken?: string;
  deliveryLink?: string;
  depositPaidAt?: string | null;
  balancePaidAt?: string | null;
}

export interface ClientRecord {
  id: string;
  name: string;
  companyName?: string;
  email: string;
  phone: string;
  whatsappPhone: string;
  notes?: string;
  createdAt: string;
}

export type ContractStatus = 'da_inviare' | 'inviato' | 'firmato';

export interface AgencyContract {
  id: string;
  projectId: string;
  projectTitle: string;
  clientName: string;
  clientEmail?: string;
  packageName: string;
  amount: number;
  status: ContractStatus;
  signature?: string | null;
  signedAt?: string | null;
  privatePath?: string;
  updatedAt: string;
}

export type AgendaEventType = 'call_conoscitiva' | 'scadenza' | 'consegna';

export interface AgendaEvent {
  id: string;
  title: string;
  clientName: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  type: AgendaEventType;
  completed: boolean;
  notes?: string;
}

export type SectionTab =
  | 'richieste'
  | 'progetti'
  | 'clienti'
  | 'contratti'
  | 'agenda'
  | 'modelli_ai';

export interface AgencyStoreState {
  packages: AgencyPackage[];
  requests: ClientRequest[];
  projects: AgencyProject[];
  clients: ClientRecord[];
  contracts: AgencyContract[];
  agenda: AgendaEvent[];
  lastSyncedAt: string;
}
