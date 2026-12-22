import { useRef, useState } from "react";
import { Camera } from "lucide-react";
import Avatar from "../components/Avatar.jsx";
import PostCard from "../components/PostCard.jsx";
import Spinner from "../components/Spinner.jsx";
import usePaged from "../hooks/usePaged";
import usePostActions from "../hooks/usePostActions.jsx";
import { getFeed, uploadPhoto } from "../api";
import { getErrorMessage } from "../api/client";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";

export default function Profile() {
  const { user, refreshUser } = useAuth();
  const toast = useToast();
  const fileRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const { items, setItems, loading, error, hasMore, loadMore, reload } = usePaged((q) => getFeed({ only: "me", ...q }));
  const { startEdit, askDelete, editModal } = usePostActions({
    onChanged: reload,
    onDeleted: (p) => setItems((l) => l.filter((x) => x.id !== p.id)),
  });

  const onPhoto = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    try {
      await uploadPhoto(file);
      await refreshUser();
      toast.success("Photo updated");
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  if (!user) return <Spinner />;

  const info = [
    ["Username", user.username && `@${user.username}`],
    ["Email", user.email],
    ["Gender", user.gender],
    ["Birthday", user.dateOfBirth && new Date(user.dateOfBirth).toLocaleDateString("en-GB")],
  ].filter(([, v]) => v);

  return (
    <div className="feed">
      <section className="card profile">
        <div className="profile-photo">
          <Avatar user={user} size={96} />
          <button className="cam" onClick={() => fileRef.current.click()} disabled={uploading} title="Change photo"><Camera size={16} /></button>
          <input ref={fileRef} type="file" accept="image/*" hidden onChange={onPhoto} />
        </div>
        <div>
          <h2>{user.name}</h2>
          <ul className="info">
            {info.map(([k, v]) => <li key={k}><span className="muted">{k}</span><b>{v}</b></li>)}
          </ul>
        </div>
      </section>

      <h3>My posts</h3>
      {error && <p className="error card">{error}</p>}
      {items.map((p) => <PostCard key={p.id} post={p} me={user} onEdit={startEdit} onDelete={askDelete} />)}
      {loading && <Spinner />}
      {!loading && !items.length && !error && <p className="muted center">You haven't posted yet.</p>}
      {hasMore && !loading && <button className="btn btn-ghost" onClick={loadMore}>Load more</button>}
      {editModal}
    </div>
  );
}
