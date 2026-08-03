export default function WhoAmI({ members, currentUserId, onChange }) {
  return (
    <div className="who-am-i">
      <label>You are</label>
      <select
        value={currentUserId ?? ''}
        onChange={(e) => onChange(e.target.value ? Number(e.target.value) : null)}
      >
        <option value="">Pick your name...</option>
        {members.map((m) => (
          <option key={m.id} value={m.id}>
            {m.name}
          </option>
        ))}
      </select>
    </div>
  );
}
