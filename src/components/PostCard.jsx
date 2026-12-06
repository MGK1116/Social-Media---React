import { Link } from "react-router-dom";
import { Pencil, Trash2, MessageCircle } from "lucide-react";
import Avatar from "./Avatar.jsx";
import { imgUrl, timeAgo } from "../lib/format";

export default function PostCard({ post, me, onEdit, onDelete, detail }) {
  const mine = me?.id && post.user.id === me.id;
  const to = `/posts/${post.id}`;
  return (
    <article className="card post">
      <header className="post-head">
        <Avatar user={post.user} />
        <div className="grow">
          <b>{post.user.name}</b>
          <small className="muted">{timeAgo(post.createdAt)}{post.updatedAt && post.updatedAt !== post.createdAt ? " • edited" : ""}</small>
        </div>
        {mine && (
          <div className="row">
            <button className="icon-btn" title="Edit" onClick={() => onEdit(post)}><Pencil size={16} /></button>
            <button className="icon-btn danger" title="Delete" onClick={() => onDelete(post)}><Trash2 size={16} /></button>
          </div>
        )}
      </header>

      {post.body && (detail ? <p className="post-body">{post.body}</p> : <Link to={to} state={{ post }} className="post-body">{post.body}</Link>)}
      {post.image && (detail ? <img className="post-img" src={imgUrl(post.image)} alt="" /> : <Link to={to} state={{ post }}><img className="post-img" src={imgUrl(post.image)} alt="" loading="lazy" /></Link>)}

      {!detail && (
        <footer className="post-foot">
          <Link to={to} state={{ post }} className="muted link"><MessageCircle size={16} /> {post.commentsCount} comments</Link>
        </footer>
      )}
    </article>
  );
}
