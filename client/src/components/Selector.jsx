export default function Selector({ value, onChange, list, name }) {
  return (
    <select value={value} onChange={e => onChange(e.target.value)}>
      <option value="">Select {name}</option>
      {list.map(m => <option key={m} value={m}>{m}</option>)}
    </select>
  );
}
