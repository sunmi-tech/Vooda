export default function Input({
  onChange,
  value,
  placeholder,
  width,
  height,
}: {
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  value: string;
  placeholder: string;
  width: string;
  height: string;
}) {
  return (
    <>
      <input
        type="text"
        className={`${width} ${height} p-3 rounded-2xl ring-1 ring-border transition-colors focus:ring-2 focus:ring-primary focus:outline-none text-base`}
        placeholder={placeholder}
        onChange={onChange}
        value={value}
      />
    </>
  );
}
