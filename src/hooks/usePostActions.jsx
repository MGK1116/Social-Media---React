import { useState } from "react";
import Modal from "../components/Modal.jsx";
import PostEditor from "../components/PostEditor.jsx";
import { deletePost, updatePost } from "../api";
import { getErrorMessage } from "../api/client";
import { useToast } from "../context/ToastContext.jsx";


export default function usePostActions({ onChanged, onDeleted }) {
  const toast = useToast();
  const [editing, setEditing] = useState(null);

  const askDelete = async (post) => {
    if (!window.confirm("Delete this post?")) return;
    try {
      await deletePost(post.id);
      toast.success("Post deleted");
      onDeleted?.(post);
    } catch (e) {
      toast.error(getErrorMessage(e));
    }
  };

  const editModal = editing && (
    <Modal title="Edit post" onClose={() => setEditing(null)}>
      <PostEditor
        initial={editing}
        submitLabel="Save"
        onCancel={() => setEditing(null)}
        onSubmit={async (fields) => {
          await updatePost(editing.id, fields);
          toast.success("Post updated");
          setEditing(null);
          onChanged?.();
        }}
      />
    </Modal>
  );

  return { startEdit: setEditing, askDelete, editModal };
}
