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
  franchise_no: string;
  status: string;
  toda?: string;      // for display
toda_id?: string; 
  driver_id: string | null;
  unit_no: string | null;
  unit_count: number | null;
  created_at: string | null;
  expires_at: string | null;
  vehicle?: {
    id: string;
    make?: string | null;
    model?: string | null;
    motor_no?: string | null;
    chassis_no?: string | null;
    plate_no?: string | null;
    sc_no?: string | null;
    unit_count?: number | null;
  }[];
};