import { Input } from "@/components/ui/input";

type Props = {
  form: any;
  setForm: React.Dispatch<React.SetStateAction<any>>;
};

export default function FranchiseBasicInfo({ form, setForm }: Props) {
  return (
    <>
      {/* FRANCHISE NO */}
      <div className="rounded-xl border bg-white p-4 shadow-sm">
        <label
          htmlFor="franchise-no"
          className="text-sm font-semibold"
        >
          Franchise No.
        </label>
        <Input
          id="franchise-no"
          name="franchise-no"
          value={form.franchise_no}
          onChange={(e) =>
            setForm((prev: any) => ({
              ...prev,
              franchise_no: e.target.value,
            }))
          }
          className="mt-2 border-2 border-gray-300 focus:border-red-500 focus:ring-red-500 bg-white"
          placeholder="Enter Franchise No."
        />
      </div>

      {/* DATE */}
      <div className="rounded-xl border bg-white p-4 shadow-sm">
        <label
          htmlFor="date-created"
          className="text-sm font-semibold"
        >
          Date Created
        </label>
        <Input
          id="date-created"
          name="date-created"
          type="date"
          value={form.created_at}
          onChange={(e) =>
            setForm((prev: any) => ({
              ...prev,
              created_at: e.target.value,
            }))
          }
          className="mt-2 border-2 border-gray-300 focus:border-red-500 focus:ring-red-500 bg-white"
        />
      </div>
    </>
  );
}