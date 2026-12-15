import { useEffect, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { api, treeUrl } from "../api.js";

// Printable sheet of QR labels. Print (Ctrl+P) and stick each label on its tree.
export default function PrintQR() {
  const [trees, setTrees] = useState([]);

  useEffect(() => {
    api.list().then(setTrees);
  }, []);

  return (
    <>
      <div className="no-print">
        <h2>QR labels ({trees.length})</h2>
        <button onClick={() => window.print()}>🖨 Print all</button>
      </div>
      <div className="labels">
        {trees.map((t) => (
          <div className="label" key={t._id}>
            <QRCodeSVG value={treeUrl(t)} size={120} includeMargin />
            <strong>{t.treeCode}</strong>
            <span>{t.localName}</span>
          </div>
        ))}
      </div>
    </>
  );
}
