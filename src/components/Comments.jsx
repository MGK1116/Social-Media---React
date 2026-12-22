import { useState } from "react";
import { Pencil, Trash2, Send, Check, X } from "lucide-react";
import Avatar from "./Avatar.jsx";
import Spinner from "./Spinner.jsx";
import usePaged from "../hooks/usePaged";
import { addComment, deleteComment, getComments, updateComment } from "../api";
import { getErrorMessage } from "../api/client";
import { timeAgo } from "../lib/format";
import { useToast } from "../context/ToastContext.jsx";

function CommentItem({ c, canEdit, canDelete, onSave, onDelete }) {
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState(c.content);
  const [busy, setBusy] = useState(false);

  const save = async () => {
    if (!text.trim()) return;
    setBusy(true);
    await onSave(c, text.trim());
    setBusy(false);
    setEditing(false);
  };

  return (
    <div className="comment">
      <Avatar user={c.user} size={34} />
      <div className="bubble grow">
        <div className="row between">
          <div><b>{c.user.name}</b> <small className="muted">{timeAgo(c.createdAt)}</small></div>
          <div className="row">
            {canEdit && !editing && <button className="icon-btn" title="Edit" onClick={() => setEditing(true)}><Pencil size={14} /></button>}
            {canDelete && <button className="icon-btn danger" title="Delete" onClick={() => onDelete(c)}><Trash2 size={14} /></button>}
          </div>
        </div>
        {editing ? (
          <div className="row" style={{ marginTop: 6 }}>
            <input className="grow" value={text} onChange={(e) => setText(e.target.value)} autoFocus />
            <button className="icon-btn" disabled={busy} onClick={save}><Check size={18} /></button>
            <button className="icon-btn" onClick={() => { setEditing(false); setText(c.content); }}><X size={18} /></button>
          </div>
        ) : (
          <p>{c.content}</p>
        )}
      </div>
    </div>
  );
}

export default function Comments({ postId, postOwnerId, me, onCountChange }) {
  const toast = useToast();
  const { items, loading, error, hasMore, loadMore, reload } = usePaged((q) => getComments(postId, q), [postId]);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);

  const add = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    setBusy(true);
    try {
      await addComment(postId, text.trim());
      setText("");
      await reload();
      onCountChange?.();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const save = async (c, content) => {
    try {
      await updateComment(postId, c.id, content);
      toast.success("Comment updated");
      reload();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const remove = async (c) => {
    if (!window.confirm("Delete this comment?")) return;
    try {
      await deleteComment(postId, c.id);
      toast.success("Comment deleted");
      await reload();
      onCountChange?.();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <section className="card comments">
      <h3>Comments</h3>
      <form className="row" onSubmit={add}>
        <Avatar user={me} size={34} />
        <input className="grow" placeholder="Write a comment..." value={text} onChange={(e) => setText(e.target.value)} />
        <button className="btn btn-sm" disabled={busy}><Send size={15} /></button>
      </form>

      {error && <p className="error">{error}</p>}
      {items.map((c) => {
        const mine = me?.id && c.user.id === me.id;
        const postOwner = me?.id && postOwnerId === me.id;
        return <CommentItem key={c.id} c={c} canEdit={mine} canDelete={mine || postOwner} onSave={save} onDelete={remove} />;
      })}
      {loading && <Spinner />}
      {!loading && !items.length && !error && <p className="muted center">No comments yet. Be the first!</p>}
      {hasMore && !loading && <button className="btn btn-ghost btn-sm" onClick={loadMore}>Load more</button>}
    </section>
  );
}
