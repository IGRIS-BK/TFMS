type Props = {
  name: string;
  setName: React.Dispatch<React.SetStateAction<string>>;
  president: string;
  setPresident: React.Dispatch<React.SetStateAction<string>>;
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
        <input
          value={president}
          onChange={(e) => setPresident(e.target.value)}
          className="w-full mt-1 border border-gray-300 rounded-md px-2.5 py-1.5 text-xs bg-white focus:ring-2 focus:ring-red-500"
          placeholder="Enter President Name"
        />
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
