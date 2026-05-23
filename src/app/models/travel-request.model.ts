import { Employee } from './employee.model';

export interface TravelRequest {
  id?: number;
  referenceNo?: string;
  requester?: Employee;
  destination: string;
  purpose: string;
  estimatedBudget: number;
  travelFrom: string;
  travelTo: string;
  tripType?: TripType;
  transportMode?: TransportMode;
  status?: TripStatus;
  hasPolicyViolation?: boolean;
  createdAt?: string;
}

export interface TravelRequestDTO {
  employeeId: number;
  tripType: TripType;
  destination: string;
  purpose: string;
  estimatedBudget: number | null;
  travelFrom: string;
  travelTo: string;
  transportMode: TransportMode | null;
}

export enum TripStatus {
  Draft        = 'draft',
  PendingManager  = 'pending_manager',
  PendingFinance  = 'pending_finance',
  Approved     = 'approved',
  Rejected     = 'rejected',
  Cancelled    = 'cancelled',
  Completed    = 'completed'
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
