import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import PostCard from "../components/PostCard.jsx";
import Comments from "../components/Comments.jsx";
import Spinner from "../components/Spinner.jsx";
import usePostActions from "../hooks/usePostActions.jsx";
import { getFeed, getPost } from "../api";
import { useAuth } from "../context/AuthContext.jsx";


async function findInFeed(id) {
  for (let page = 1; page <= 3; page++) {
    const list = await getFeed({ only: "all", page, limit: 50 });
    const hit = list.find((p) => p.id === id);
    if (hit) return hit;
    if (list.length < 50) break;
  }
  return null;
}

export default function PostDetails() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [post, setPost] = useState(location.state?.post ?? null);
  const [loading, setLoading] = useState(!location.state?.post);
  const [notFound, setNotFound] = useState(false);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    let off = false;
    (async () => {
      try {
        const p = await getPost(id);
        if (!off) setPost(p);
      } catch {
        try {
          const p = await findInFeed(id);
          if (!off && p) setPost(p);
          else if (!off && !post) setNotFound(true);
        } catch {
          if (!off && !post) setNotFound(true);
        }
      } finally {
        if (!off) setLoading(false);
      }
    })();
    return () => {
      off = true;
    };

  }, [id, tick]);

  const { startEdit, askDelete, editModal } = usePostActions({
    onChanged: () => setTick((t) => t + 1),
    onDeleted: () => navigate("/", { replace: true }),
  });

  if (loading) return <Spinner />;
  if (notFound || !post)
    return (
      <div className="card center">
        <h2>Post not found</h2>
        <Link to="/" className="btn" style={{ marginTop: 14 }}>Back to home</Link>
      </div>
    );

  return (
    <div className="feed">
      <Link to="/" className="link blue"><ArrowLeft size={16} /> Back</Link>
      <PostCard post={post} me={user} detail onEdit={startEdit} onDelete={askDelete} />
      <Comments postId={post.id} postOwnerId={post.user.id} me={user} />
      {editModal}
    </div>
  );
}
