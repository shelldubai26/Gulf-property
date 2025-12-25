
export enum PaymentStatus {
  PENDING = 'PENDING',
  PAID = 'PAID',
  OVERDUE = 'OVERDUE',
  UPCOMING = 'UPCOMING'
}

export interface PaymentMilestone {
  id: string;
  milestone: string;
  date: string; // ISO format YYYY-MM-DD
  amount: number;
  currency: string;
  status: PaymentStatus;
  clientId: string;
  projectName: string;
}

export interface Client {
  id: string;
  name: string;
  email: string;
  phone: string;
  activeProject: string;
}

export interface OCRResult {
  milestone: string;
  date: string;
  amount: number;
}
