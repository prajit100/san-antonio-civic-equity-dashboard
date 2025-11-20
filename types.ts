export interface RentRow {
  zip: string;
  median_rent: number;
}

export interface IncomeRow {
  zip: string;
  median_income: number;
}

export interface TransitRow {
  zip: string;
  bus_stops: number;
}

export interface MergedData {
  zip: string;
  median_rent: number;
  median_income: number;
  bus_stops: number;
  affordability_burden: number; // ratio
}

export interface UploadState {
  rent: File | null;
  income: File | null;
  transit: File | null;
}

export type SortKey = keyof MergedData;
export type SortDirection = 'asc' | 'desc';

export interface SortConfig {
  key: SortKey;
  direction: SortDirection;
}