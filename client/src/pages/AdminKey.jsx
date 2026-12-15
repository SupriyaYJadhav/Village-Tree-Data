import { useState } from "react";
import { getAdminKey, setAdminKey } from "../api.js";

// Only people who know the admin key can add / edit / delete trees.
export default function AdminKey() {
  const [key, setKey] = useState(getAdminKey());
  const [saved, setSaved] = useState(false);

  return (
    <div className="card form">
      <h2>Admin key</h2>
      <p>Enter the key from the server's .env file (ADMIN_KEY). It is stored only in this browser.</p>
      <input
        type="password"
        value={key}
        onChange={(e) => { setKey(e.target.value); setSaved(false); }}
      />
      <button onClick={() => { setAdminKey(key); setSaved(true); }}>Save</button>
      {saved && <p>Saved ✔</p>}
    </div>
  );
}
