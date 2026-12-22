import api from "./client";


const data = (res) => res.data;
const payload = (res) => res.data?.data ?? res.data;

const toForm = (obj) => {
  const f = new FormData();
  Object.entries(obj).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== "") f.append(k, v);
  });
  return f;
};

const listOf = (res, ...keys) => {
  const d = payload(res);
  if (Array.isArray(d)) return d;
  for (const k of keys) if (Array.isArray(d?.[k])) return d[k];
  return [];
};

export const normUser = (u) =>
  u ? { ...u, id: u._id ?? u.id, name: u.name ?? u.username ?? "User", photo: u.photo ?? u.profilePhoto ?? u.avatar ?? u.image ?? null } : { id: null, name: "Unknown", photo: null };

export const normPost = (p) => ({
  ...p,
  id: p._id ?? p.id,
  body: p.body ?? p.content ?? "",
  image: p.image ?? p.photo ?? null,
  user: normUser(p.user ?? p.author ?? p.createdBy),
  commentsCount: p.commentsCount ?? p.comments?.length ?? 0,
});

export const normComment = (c) => ({
  ...c,
  id: c._id ?? c.id,
  content: c.content ?? c.text ?? c.body ?? "",
  user: normUser(c.commentCreator ?? c.user ?? c.author ?? c.createdBy),
});



export const signup = (body) => api.post("/users/signup", body).then(payload);


export async function signin(login, password) {
  const attempts = login.includes("@")
    ? [{ email: login, password }, { login, password }, { username: login, password }]
    : [{ username: login, password }, { login, password }, { email: login, password }];
  let last;
  for (const body of attempts) {
    try {
      return await api.post("/users/signin", body).then(payload);
    } catch (e) {
      last = e;
      const s = e.response?.status;
      if (s !== 400 && s !== 422) throw e;
    }
  }
  throw last;
}

export const getProfile = () => api.get("/users/profile-data").then((r) => { const d = payload(r); return normUser(d.user ?? d); });
export const changePassword = (password, newPassword) =>
  api.patch("/users/change-password", { password, newPassword }).then(payload);
export const uploadPhoto = (file) => api.put("/users/upload-photo", toForm({ photo: file })).then(payload);

// ---------- posts ----------
const mapPosts = (res) => listOf(res, "posts", "items", "feed").map(normPost);

export const getFeed = ({ only = "all", page = 1, limit = 10 } = {}) =>
  api.get("/posts/feed", { params: { only, page, limit } }).then(mapPosts);

export const getAllPosts = ({ page = 1, limit = 10 } = {}) =>
  api.get("/posts", { params: { page, limit } }).then(mapPosts);

export async function getPost(id) {
  const d = await api.get(`/posts/${id}`).then(payload);
  return normPost(d.post ?? d);
}


const sendPost = (method, url, { body, image, removeImage }) => {
  if (image instanceof File) return api.request({ method, url, data: toForm({ body, image }) }).then(data);
  const json = { body };
  if (removeImage) json.removeImage = true;
  return api.request({ method, url, data: json }).then(data);
};
export const createPost = (fields) => sendPost("post", "/posts", fields);
export const updatePost = (id, fields) => sendPost("put", `/posts/${id}`, fields);
export const deletePost = (id) => api.delete(`/posts/${id}`).then(data);

// ---------- comments ----------
export const getComments = (postId, { page = 1, limit = 10 } = {}) =>
  api.get(`/posts/${postId}/comments`, { params: { page, limit } }).then((r) => listOf(r, "comments", "items").map(normComment));
export const addComment = (postId, content) => api.post(`/posts/${postId}/comments`, { content }).then(data);
export const updateComment = (postId, id, content) => api.put(`/posts/${postId}/comments/${id}`, { content }).then(data);
export const deleteComment = (postId, id) => api.delete(`/posts/${postId}/comments/${id}`).then(data);
