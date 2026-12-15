import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { api } from "../api.js";

const empty = {
  localName: "",
  species: "",
  scientificName: "",
  plantedBy: "",
  plantedOn: "",
  ageYears: "",
  heightM: "",
  girthCm: "",
  health: "Healthy",
  ownership: "Public",
  locationName: "",
  latitude: "",
  longitude: "",
  photoUrl: "",
  notes: "",
};

export default function TreeForm() {
  const { id } = useParams(); // present when editing
  const navigate = useNavigate();
  const [form, setForm] = useState(empty);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!id) return;
    api.get(id).then((t) =>
      setForm({
        ...empty,
        ...t,
        plantedOn: t.plantedOn ? t.plantedOn.slice(0, 10) : "",
      })
    );
  }, [id]);

  const set = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const useMyLocation = () => {
    navigator.geolocation.getCurrentPosition(
      (pos) =>
        setForm((f) => ({
          ...f,
          latitude: pos.coords.latitude.toFixed(6),
          longitude: pos.coords.longitude.toFixed(6),
        })),
      () => setError("Could not read GPS location")
    );
  };

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    // remove empty strings so Mongo doesn't get "" for numbers/dates
    const body = Object.fromEntries(
      Object.entries(form).filter(([k, v]) => v !== "" && !["_id", "__v", "createdAt", "updatedAt", "treeCode"].includes(k))
    );
    try {
      const saved = id ? await api.update(id, body) : await api.create(body);
      navigate(`/tree/${saved._id}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const field = (name, label, type = "text", extra = {}) => (
    <label>
      {label}
      <input name={name} type={type} value={form[name] ?? ""} onChange={set} {...extra} />
    </label>
  );

  return (
    <form className="card form" onSubmit={submit}>
      <h2>{id ? "Edit tree" : "Add a tree"}</h2>
      {error && <p className="error">{error}</p>}

      {field("localName", "Local name *", "text", { required: true })}
      {field("species", "Species (e.g. Neem, Banyan, Mango)")}
      {field("scientificName", "Scientific name")}
      {field("plantedBy", "Planted by")}
      {field("plantedOn", "Planted on", "date")}
      {field("ageYears", "Age (years)", "number", { min: 0 })}
      {field("heightM", "Height (metres)", "number", { min: 0, step: "0.1" })}
      {field("girthCm", "Girth / trunk circumference (cm)", "number", { min: 0 })}

      <label>
        Health
        <select name="health" value={form.health} onChange={set}>
          <option>Healthy</option>
          <option>Needs care</option>
          <option>Diseased</option>
          <option>Dead</option>
        </select>
      </label>

      <label>
        Ownership
        <select name="ownership" value={form.ownership} onChange={set}>
          <option>Public</option>
          <option>Temple</option>
          <option>School</option>
          <option>Private farm</option>
          <option>Forest</option>
          <option>Other</option>
        </select>
      </label>

      {field("locationName", "Location description (landmark / ward)")}
      <div className="row">
        {field("latitude", "Latitude", "number", { step: "any" })}
        {field("longitude", "Longitude", "number", { step: "any" })}
        <button type="button" onClick={useMyLocation}>📍 Use my location</button>
      </div>
      {field("photoUrl", "Photo URL")}

      <label>
        Notes
        <textarea name="notes" rows="3" value={form.notes ?? ""} onChange={set} />
      </label>

      <button type="submit" disabled={saving}>{saving ? "Saving..." : "Save tree"}</button>
    </form>
  );
}
