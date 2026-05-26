import { Employee } from './employee.model';

export interface TravelRequest {
  id?: number;
  referenceNo?: string;
  requester?: Employee;
  destination: string;
  startingPlace?: string;    // where the employee starts travel from
  purpose: string;
  estimatedBudget: number;
  travelFrom: string;
  travelTo: string;
  tripType?: TripType;
  transportMode?: TransportMode;
  travelClass?: TravelClass;  // train class: first, second, sleeper, general
  status?: TripStatus;
  hasPolicyViolation?: boolean;
  overrideNote?: string;       // reason if disapproved
  assignedManager?: Employee;
  createdAt?: string;
}

export interface TravelRequestDTO {
  employeeId: number;
  tripType: TripType;
  destination: string;
  startingPlace: string;
  purpose: string;
  estimatedBudget: number | null;
  travelFrom: string;
  travelTo: string;
  transportMode: TransportMode | null;
  travelClass: TravelClass | null;
}

// Status enum — matches the backend TripStatus exactly
export enum TripStatus {
  Draft               = 'draft',
  ManagerPending      = 'manager_pending',
  ManagerApproved     = 'manager_approved',
  FinancePending      = 'finance_pending',
  FinanceApproved     = 'finance_approved',
  ManagerDisapproved  = 'manager_disapproved',
  FinanceDisapproved  = 'finance_disapproved',
  Cancelled           = 'cancelled',
  Completed           = 'completed'
}

export enum TripType {
  Domestic      = 'domestic',
  International = 'international'
}

export enum TransportMode {
  Train = 'train',
  Road  = 'road',
  Air   = 'air'
}

// Travel class for train journeys
export enum TravelClass {
  FirstClass  = 'first_class',
  SecondClass = 'second_class',
  Sleeper     = 'sleeper',
  General     = 'general'
}
