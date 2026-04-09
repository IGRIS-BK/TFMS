import React from "react";

type Driver = {
  id: string;
  first_name: string;
  last_name: string;
  franchise_no?: string;
};

type Props = {
  name: string;
  setName: React.Dispatch<React.SetStateAction<string>>;
  president: string;
  setPresident: React.Dispatch<React.SetStateAction<string>>;
  eligiblePresidents?: Driver[];
  route: string;
  setRoute: React.Dispatch<React.SetStateAction<string>>;
  description: string;
  setDescription: React.Dispatch<React.SetStateAction<string>>;
};

export default function TodaFormFields({
  name,
  setName,
  president,
  setPresident,
  eligiblePresidents = [],
  route,
  setRoute,
  description,
  setDescription,
}: Props) {
  return (
    <div className="space-y-3">
      {/* TODA NAME */}
      <div>
        <label className="text-[10px] font-semibold text-gray-600 uppercase">
          TODA Name
        </label>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full mt-1 border border-gray-300 rounded-md px-2.5 py-1.5 text-xs bg-white focus:ring-2 focus:ring-red-500"
          placeholder="Enter TODA Name"
        />
      </div>

      {/* PRESIDENT */}
      <div>
        <label className="text-[10px] font-semibold text-gray-600 uppercase">
          President
        </label>

        <select
          value={president}
          onChange={(e) => setPresident(e.target.value)}
          className="w-full mt-1 border border-gray-300 rounded-md px-2.5 py-1.5 text-xs bg-white focus:ring-2 focus:ring-red-500"
        >
          <option value="">Select President</option>

          {eligiblePresidents.length === 0 ? (
            <option value="" disabled>
              No eligible operators found
            </option>
          ) : (
            eligiblePresidents.map((d) => {
              const fullName = `${d.first_name} ${d.last_name}`;
              return (
                <option key={d.id} value={fullName}>
                  {fullName}
                  {d.franchise_no && d.franchise_no !== "-"
                    ? ` - ${d.franchise_no}`
                    : ""}
                </option>
              );
            })
          )}
        </select>
      </div>

      {/* ROUTE */}
      <div>
        <label className="text-[10px] font-semibold text-gray-600 uppercase">
          Route
        </label>
        <input
          value={route}
          onChange={(e) => setRoute(e.target.value)}
          className="w-full mt-1 border border-gray-300 rounded-md px-2.5 py-1.5 text-xs bg-white focus:ring-2 focus:ring-red-500"
          placeholder="Enter Route"
        />
      </div>

      {/* DESCRIPTION */}
      <div>
        <label className="text-[10px] font-semibold text-gray-600 uppercase">
          Description
        </label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="w-full mt-1 border border-gray-300 rounded-md px-2.5 py-1.5 text-xs bg-white focus:ring-2 focus:ring-red-500 resize-none"
          placeholder="Enter Description"
        />
      </div>
    </div>
  );
}