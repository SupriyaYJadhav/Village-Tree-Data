import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { QRCodeSVG } from "qrcode.react";
import { api, treeUrl } from "../api.js";

const fmt = (d) => (d ? new Date(d).toLocaleDateString() : "-");

export default function TreeDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [tree, setTree] = useState(null);
  const [error, setError] = useState("");
  const qrRef = useRef(null);

  useEffect(() => {
    api.get(id).then(setTree).catch((e) => setError(e.message));
  }, [id]);

  const downloadQR = () => {
    const svg = qrRef.current.querySelector("svg");
    const blob = new Blob([new XMLSerializer().serializeToString(svg)], {
      type: "image/svg+xml",
    });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `${tree.treeCode}.svg`;
    a.click();
  };

  const remove = async () => {
    if (!window.confirm("Delete this tree record?")) return;
    try {
      await api.remove(tree._id);
      navigate("/");
    } catch (e) {
      setError(e.message);
    }
  };

  if (error) return <p className="error">{error}</p>;
  if (!tree) return <p>Loading...</p>;

  const rows = [
    ["Species", tree.species],
    ["Scientific name", tree.scientificName],
    ["Planted by", tree.plantedBy],
    ["Planted on", fmt(tree.plantedOn)],
    ["Age (years)", tree.ageYears],
    ["Height (m)", tree.heightM],
    ["Girth (cm)", tree.girthCm],
    ["Health", tree.health],
    ["Ownership", tree.ownership],
    ["Location", tree.locationName],
    ["Registered on", fmt(tree.createdAt)],
    ["Last updated", fmt(tree.updatedAt)],
  ];

  return (
    <div className="card">
      <h2>{tree.localName} <small>({tree.treeCode})</small></h2>

      {tree.photoUrl && <img className="photo" src={tree.photoUrl} alt={tree.localName} />}

      <table>
        <tbody>
          {rows.map(([k, v]) => (
            <tr key={k}><th>{k}</th><td>{v ?? "-"}</td></tr>
          ))}
          {tree.latitude != null && tree.longitude != null && (
            <tr>
              <th>Map</th>
              <td>
                <a
                  target="_blank"
                  rel="noreferrer"
                  href={`https://www.google.com/maps?q=${tree.latitude},${tree.longitude}`}
                >
                  Open in Google Maps ({tree.latitude}, {tree.longitude})
                </a>
              </td>
            </tr>
          )}
          {tree.notes && <tr><th>Notes</th><td>{tree.notes}</td></tr>}
        </tbody>
      </table>

      <div className="qr-box no-print" ref={qrRef}>
        <QRCodeSVG value={treeUrl(tree)} size={180} includeMargin />
        <p>Scan to open this page</p>
        <button onClick={downloadQR}>Download QR (SVG)</button>
      </div>

      <div className="actions no-print">
        <Link to={`/edit/${tree._id}`}><button>Edit</button></Link>
        <button className="danger" onClick={remove}>Delete</button>
      </div>
    </div>
  );
}
