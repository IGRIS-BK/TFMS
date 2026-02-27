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
