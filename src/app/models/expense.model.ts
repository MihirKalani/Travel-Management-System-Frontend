import { TravelRequest } from './travel-request.model';

export interface ExpenseEntry {
  expenseId?: number;
  travelRequest?: TravelRequest;
  category: ExpenseCategory;
  amount: number;
  proofFilePath?: string;
  reimbursementStatus?: string;
  submittedDate?: string;
}

export interface ExpenseDTO {
  travelRequestId: number;
  category: string;
  amount: number;
  proofFilePath?: string;
}

export enum ExpenseCategory {
  Food = 'Food',
  Stay = 'Stay',
  Transport = 'Transport',
  LocalTransport = 'LocalTransport',
  Other = 'Other'
}
