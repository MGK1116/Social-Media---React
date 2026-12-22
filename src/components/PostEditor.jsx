import { useRef, useState } from "react";
import { ImagePlus, Send, X } from "lucide-react";
import { getErrorMessage } from "../api/client";
import { imgUrl } from "../lib/format";


export default function PostEditor({ initial, submitLabel = "Post", onSubmit, onCancel }) {
  const [body, setBody] = useState(initial?.body ?? "");
  const [file, setFile] = useState(null);
  const [removeImage, setRemoveImage] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const fileRef = useRef(null);

  const preview = file ? URL.createObjectURL(file) : !removeImage ? imgUrl(initial?.image) : null;

  const submit = async (e) => {
    e.preventDefault();
    if (!body.trim() && !file && !preview) return setError("Write something or add an image");
    setBusy(true);
    setError("");
    try {
      await onSubmit({ body: body.trim(), image: file, removeImage });
      if (!initial) { setBody(""); setFile(null); }
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="editor" onSubmit={submit}>
      <textarea rows={3} placeholder="What's on your mind?" value={body} onChange={(e) => setBody(e.target.value)} />
      {preview && (
        <div className="preview">
          <img src={preview} alt="" />
          <button type="button" className="icon-btn x" onClick={() => { setFile(null); setRemoveImage(true); if (fileRef.current) fileRef.current.value = ""; }}><X size={16} /></button>
        </div>
      )}
      {error && <p className="error">{error}</p>}
      <div className="editor-foot">
        <label className="btn btn-ghost btn-sm">
          <ImagePlus size={16} /> Image
          <input ref={fileRef} type="file" accept="image/*" hidden onChange={(e) => { setFile(e.target.files[0] || null); setRemoveImage(false); }} />
        </label>
        <div className="row">
          {onCancel && <button type="button" className="btn btn-ghost btn-sm" onClick={onCancel}>Cancel</button>}
          <button className="btn btn-sm" disabled={busy}><Send size={15} /> {busy ? "Saving..." : submitLabel}</button>
        </div>
      </div>
    </form>
  );
}
