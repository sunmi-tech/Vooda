export default function Input({
  onChange,
  value,
  placeholder,
  width,
  height,
  label,
}: {
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  value: string;
  placeholder: string;
  width: string;
  height: string;
  label: string;
}) {
  return (
    <>
      <label className="sr-only" htmlFor="q">
        {label}
      </label>
      <input
        type="text"
        className={`${width} ${height} p-3 rounded-lg hover:shadow-sm ring-1 ring-border transition-colors focus:ring-2 focus:ring-primary focus:outline-none text-base`}
        placeholder={placeholder}
        onChange={onChange}
        value={value}
      />
    </>
  );
}
