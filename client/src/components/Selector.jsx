
export default function Selector({ value, list, name, setValue }) {

  return (
    <select value={value} onChange={e => setValue(e.target.value)}>
      <option value="">Select {name}</option>
      {list.map(m => <option key={m} value={m}>{m}</option>)}
    </select>
  );
}
