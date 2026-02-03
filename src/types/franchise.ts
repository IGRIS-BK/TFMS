export type FranchiseStatus = "Active" | "Expired" | "Expiring Soon";

export interface Franchise {
  id: number;
  franchiseNo: string;
  driverName: string;
  plateNo: string;
  expiryDate: string;
  status: FranchiseStatus;
}
