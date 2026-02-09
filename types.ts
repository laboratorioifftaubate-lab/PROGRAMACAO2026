
export type Priority = 'Baixa' | 'Média' | 'Alta';
export type Status = 'segunda' | 'terça' | 'quarta' | 'quinta' | 'sexta' | 'sábado' | 'domingo';
export type AppView = 'kanban' | 'cleaning';
export type UserRole = 'programador' | 'producao';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  position: string;
}

export interface KanbanCard {
  id: string;
  title: string; // Nome do Produto
  description: string; // Descrição do Produto
  priority: Priority;
  category: string;
  status: Status;
  processStatus: string;
  equipment?: string;
  createdAt: number;
  scheduledWeek: number;
  isFinished?: boolean;
  billingDate?: string; // Data de Faturamento
  
  // Campos técnicos
  ipc: string;
  numCartao: string;
  volEmbalagem: string;
  peso: string;
  tipoEmbalagem: string;
  certificacao: 'Kosher' | 'Hallal' | 'N Kosher';
  temGordura: boolean;
  isPepsico: boolean;
  tipoEtiqueta: 'Grande' | 'Pequena';
  allergens: string[]; // IDs dos alergênicos selecionados

  // Novos campos de tempo
  processTime: string; // Tempo de Processo
  cleaningTime: string; // Tempo de Limpeza
}

export interface CleaningRecord {
  id: string;
  date: string; // DATA DE FABRICAÇÃO
  equipment: string; // EQUIPAMENTO
  productName: string; // PRODUTO
  ipc: string; // IPC
  type: string; // TIPO DE LIMPEZA
  gain: string; // GANHO
  allergenValue: string; // ALERGÉNO (como os valores '5', '5,8' da imagem)
}

export interface Column {
  id: Status;
  title: string;
  color: string;
}

export const COLUMNS: Column[] = [
  { id: 'segunda', title: 'Segunda-feira', color: 'bg-slate-50' },
  { id: 'terça', title: 'Terça-feira', color: 'bg-slate-50' },
  { id: 'quarta', title: 'Quarta-feira', color: 'bg-slate-50' },
  { id: 'quinta', title: 'Quinta-feira', color: 'bg-slate-50' },
  { id: 'sexta', title: 'Sexta-feira', color: 'bg-slate-50' },
  { id: 'sábado', title: 'Sábado', color: 'bg-blue-50' },
  { id: 'domingo', title: 'Domingo', color: 'bg-blue-50' }
];

export const CATEGORIES = ['Aromas', 'Fragrâncias', 'Manutenção', 'Qualidade', 'Logística', 'Segurança', 'Outros'];
export const EQUIPMENTS = ['4B01', '4B03', '4B04', '4B07', 'CARGAS PEQUENAS'];
export const PACKAGE_TYPES = ['PBG', 'PBH', 'PBS', 'BR1', 'BAS', 'D90', 'P80', 'DAE'];
export const CERTIFICATIONS = ['Kosher', 'Hallal', 'N Kosher'];

export const ALLERGENS = [
  { id: 'leite', label: 'LEITE', color: 'bg-red-600', text: 'text-white' },
  { id: 'soja', label: 'SOJA', color: 'bg-green-600', text: 'text-white' },
  { id: 'cereais', label: 'CEREAIS', color: 'bg-blue-600', text: 'text-white' },
  { id: 'gluten', label: 'GLUTEN', color: 'bg-blue-800', text: 'text-white' },
  { id: 'ovo', label: 'OVO', color: 'bg-black', text: 'text-white' },
  { id: 'peixe', label: 'PEIXE', color: 'bg-slate-300', text: 'text-slate-800' },
];

export const PROCESS_STATUSES = [
  { id: 'po_criada', label: 'PO CRIADA', color: 'bg-white', border: 'border-slate-300', text: 'text-slate-800' },
  { id: 'po_enviada', label: 'PO ENVIADA AO ALMOX.', color: 'bg-[#cfe2f3]', border: 'border-[#a2c4e0]', text: 'text-slate-800' },
  { id: 'po_pesada', label: 'PO PESADA', color: 'bg-[#ffff00]', border: 'border-[#e6e600]', text: 'text-slate-800' },
  { id: 'po_finalizada', label: 'PO FINALIZADA', color: 'bg-[#b7b7b7]', border: 'border-[#999999]', text: 'text-white' },
  { id: 'pesando', label: 'PESANDO', color: 'bg-[#f6b26b]', border: 'border-[#e69138]', text: 'text-white' },
  { id: 'po_liberada', label: 'PO LIBERADA PROD.', color: 'bg-[#93c47d]', border: 'border-[#6aa84f]', text: 'text-white' },
  { id: 'po_impressa', label: 'PO IMPRESSA', color: 'bg-[#3d85c6]', border: 'border-[#0b5394]', text: 'text-white' },
  { id: 'falta_mp', label: 'FALTA DE MP', color: 'bg-[#ff0000]', border: 'border-[#cc0000]', text: 'text-white' },
  { id: 'po_retirada', label: 'PO RETIRADA NA PESAGEM', color: 'bg-[#f4cccc]', border: 'border-[#ea9999]', text: 'text-slate-800' },
  { id: 'po_reprogramada', label: 'PO REPROGRAMADA', color: 'bg-[#666666]', border: 'border-[#444444]', text: 'text-white' },
  { id: 'po_processo_envio', label: 'PO EM PROCESSO DE ENVIO AO ALMOX.', color: 'bg-[#674ea7]', border: 'border-[#351c75]', text: 'text-white' },
];
