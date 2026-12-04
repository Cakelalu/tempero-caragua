import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import CreatePostComponent from '../components/CreatePost';

export default function CreatePostPage() {
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(true);

  const getUserData = () => {
    try {
      const user = JSON.parse(localStorage.getItem("user") || "{}");
      return {
        id: user.id || null,
        name: user.nome || "",
        profileImage: user.imagemPerfil || ""
      };
    } catch {
      return { id: null, name: "", profileImage: "" };
    }
  };

  const userData = getUserData();

  const handlePostCreated = async () => {
    setIsOpen(false);
    navigate("/");
  };

  useEffect(() => {
    if (!isOpen) navigate("/");
  }, [isOpen, navigate]);

  if (!userData.id) {
    navigate("/login");
    return null;
  }

  return (
    <CreatePostComponent
      authorId={userData.id}
      onClose={() => { setIsOpen(false); navigate("/"); }}
      onPostCreated={handlePostCreated}
      userName={userData.name}
      profileImage={userData.profileImage}
    />
  );
}
