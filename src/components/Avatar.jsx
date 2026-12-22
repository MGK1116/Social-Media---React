import { imgUrl } from "../lib/format";
export default function Avatar({ user, size = 40 }) {
  const src = imgUrl(user?.photo);
  const style = { width: size, height: size, fontSize: size * 0.42 };
  return src ? (
    <img className="avatar" style={style} src={src} alt={user?.name || ""} />
  ) : (
    <span className="avatar ph" style={style}>{(user?.name || "?").charAt(0).toUpperCase()}</span>
  );
}
