import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { StatusFilter } from "@/hooks/useFranchisePage";

type Props = {
  searchTerm: string;
  setSearchTerm: React.Dispatch<React.SetStateAction<string>>;
  statusFilter: StatusFilter;
  setStatusFilter: React.Dispatch<React.SetStateAction<StatusFilter>>;
};

export default function FranchiseToolbar({
  searchTerm,
  setSearchTerm,
  statusFilter,
  setStatusFilter,
}: Props) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div className="relative w-full max-w-md">
        <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">
          🔍
        </span>

        <input
          type="text"
          placeholder="Search franchise..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full rounded-full border border-gray-300 bg-white py-2.5 pl-10 pr-4 shadow-sm transition-all duration-200 focus:border-black focus:outline-none focus:ring-2 focus:ring-black"
        />
      </div>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" className="text-black">
            {statusFilter === "All" ? "Status" : statusFilter}
          </Button>
        </DropdownMenuTrigger>

        <DropdownMenuContent className="w-32">
          <DropdownMenuGroup>
            <DropdownMenuLabel>Status Filter</DropdownMenuLabel>
            <DropdownMenuRadioGroup
              value={statusFilter}
              onValueChange={(value) =>
                setStatusFilter(value as StatusFilter)
              }
            >
              <DropdownMenuRadioItem value="All">All</DropdownMenuRadioItem>
              <DropdownMenuRadioItem value="New">New</DropdownMenuRadioItem>
              <DropdownMenuRadioItem value="Renew">Renew</DropdownMenuRadioItem>
              <DropdownMenuRadioItem value="Expired">
                Expired
              </DropdownMenuRadioItem>
            </DropdownMenuRadioGroup>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}