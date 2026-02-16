import { type Database } from "@/lib/database.types";

export type DriverRow =
  Database["public"]["Tables"]["drivers"]["Row"];

export type FranchiseRow =
  Database["public"]["Tables"]["franchises"]["Row"];

export type FranchiseWithDrivers =
  FranchiseRow & {
    drivers: DriverRow[] | null;
  };
