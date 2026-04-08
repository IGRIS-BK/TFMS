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
        <label className="text-sm font-semibold">Franchise No.</label>
        <Input
          value={form.franchise_no}
          onChange={(e) =>
            setForm((prev: any) => ({
              ...prev,
              franchise_no: e.target.value,
            }))
          }
        />
      </div>

      {/* DATE */}
      <div className="rounded-xl border bg-white p-4 shadow-sm">
        <label className="text-sm font-semibold">Date Created</label>
        <Input
          type="date"
          value={form.created_at}
          onChange={(e) =>
            setForm((prev: any) => ({
              ...prev,
              created_at: e.target.value,
            }))
          }
        />
      </div>
    </>
  );
}