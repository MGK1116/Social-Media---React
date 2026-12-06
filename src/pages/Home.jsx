import PostEditor from "../components/PostEditor.jsx";
import PostCard from "../components/PostCard.jsx";
import Spinner from "../components/Spinner.jsx";
import usePaged from "../hooks/usePaged";
import usePostActions from "../hooks/usePostActions.jsx";
import { createPost, getAllPosts, getFeed } from "../api";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";


const fetchPosts = async (q) => {
  try {
    return await getFeed({ only: "all", ...q });
  } catch {
    return getAllPosts(q);
  }
};

export default function Home() {
  const { user } = useAuth();
  const toast = useToast();
  const { items, setItems, loading, error, hasMore, loadMore, reload } = usePaged(fetchPosts);
  const { startEdit, askDelete, editModal } = usePostActions({
    onChanged: reload,
    onDeleted: (p) => setItems((l) => l.filter((x) => x.id !== p.id)),
  });

  return (
    <div className="feed">
      <div className="card">
        <PostEditor
          onSubmit={async (fields) => {
            await createPost(fields);
            toast.success("Post created");
            reload();
          }}
        />
      </div>

      {error && <p className="error card">{error}</p>}
      {items.map((p) => <PostCard key={p.id} post={p} me={user} onEdit={startEdit} onDelete={askDelete} />)}
      {loading && <Spinner />}
      {!loading && !items.length && !error && <p className="muted center">No posts yet.</p>}
      {hasMore && !loading && <button className="btn btn-ghost" onClick={loadMore}>Load more</button>}
      {editModal}
    </div>
  );
}
