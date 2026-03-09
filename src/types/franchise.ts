export type FranchiseStatus = "New" | "Renew";

export interface Franchise {
  [x: string]: any;
  id: number;
  franchiseNo: string;
  driver: any;
  driverName: string;
  plateNo: string;
  expiryDate: string;
  status: FranchiseStatus;
  created_at: string | number | Date;
  expires_at: string | number | Date;
  vehicle_id?: string | null;
  unit_count?: number | null;
}

export type FranchiseWithExpiry = {
  id: string;
  created_at: string | null;
  driver_id: string;
  franchise_no: string | null;
  sc_no: string | null;
  status: string | null;
  unit_count: number | null;
  unit_no: string | null;
  vehicle_id?: string | null;
  expires_at?: string | null;
};