import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api.js";

export default function Home() {
  const [trees, setTrees] = useState([]);
  const [stats, setStats] = useState(null);
  const [search, setSearch] = useState("");
  const [health, setHealth] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    api.stats().then(setStats).catch((e) => setError(e.message));
  }, []);

  useEffect(() => {
    const params = {};
    if (search) params.search = search;
    if (health) params.health = health;
    api.list(params).then(setTrees).catch((e) => setError(e.message));
  }, [search, health]);

  return (
    <>
      {error && <p className="error">{error}</p>}

      {stats && (
        <section className="stats">
          <div className="stat big">
            <span>{stats.total}</span>
            Total trees
          </div>
          {stats.byHealth.map((h) => (
            <div className="stat" key={h._id}>
              <span>{h.count}</span>
              {h._id}
            </div>
          ))}
        </section>
      )}

      {stats && stats.bySpecies.length > 0 && (
        <section className="card">
          <h3>Trees by species</h3>
          <p>
            {stats.bySpecies.map((s) => `${s._id}: ${s.count}`).join("  •  ")}
          </p>
        </section>
      )}

      <div className="filters">
        <input
          placeholder="Search by name, species, code, location..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select value={health} onChange={(e) => setHealth(e.target.value)}>
          <option value="">All health</option>
          <option>Healthy</option>
          <option>Needs care</option>
          <option>Diseased</option>
          <option>Dead</option>
        </select>
      </div>

      <table>
        <thead>
          <tr>
            <th>Code</th>
            <th>Name</th>
            <th>Species</th>
            <th>Location</th>
            <th>Health</th>
          </tr>
        </thead>
        <tbody>
          {trees.map((t) => (
            <tr key={t._id}>
              <td><Link to={`/tree/${t._id}`}>{t.treeCode}</Link></td>
              <td>{t.localName}</td>
              <td>{t.species || "-"}</td>
              <td>{t.locationName || "-"}</td>
              <td>{t.health}</td>
            </tr>
          ))}
          {trees.length === 0 && (
            <tr><td colSpan="5">No trees found.</td></tr>
          )}
        </tbody>
      </table>
    </>
  );
}
