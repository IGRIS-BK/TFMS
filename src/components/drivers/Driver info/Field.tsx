type Props = {
  label: string;
  value?: any;
  children?: React.ReactNode;
};

export default function Field({ label, value, children }: Props) {
  return (
    <div className="border px-3 py-2 min-h-[60px]">
      <p className="text-xs font-semibold uppercase text-gray-500">
        {label}
      </p>
      <div className="mt-1 text-sm font-medium text-gray-900">
        {children || value || "-"}
      </div>
    </div>
  );
}