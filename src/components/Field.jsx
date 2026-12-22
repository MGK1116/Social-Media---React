export default function Field({ label, type = "text", options, ...props }) {
  return (
    <label className="field">
      <span>{label}</span>
      {type === "select" ? (
        <select {...props}>{options.map((o) => <option key={o} value={o}>{o}</option>)}</select>
      ) : (
        <input type={type} {...props} />
      )}
    </label>
  );
}
