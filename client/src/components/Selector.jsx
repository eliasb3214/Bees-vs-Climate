/**
 * Dropdown selector for a list of options.
 * @param {object} props component inputs
 * @param {string} props.value selected value
 * @param {Array<string>} props.list options to display
 * @param {string} props.name label for the placeholder
 * @param {function(string)} props.setValue setter for the selected value
 * @returns {JSX.Element} select element
 */
export default function Selector({ value, list, name, setValue }) {

  return (
    <select value={value} onChange={e => setValue(e.target.value)}>
      <option value="">Select {name}</option>
      {list.map(m => <option key={m} value={m}>{m}</option>)}
    </select>
  );
}
