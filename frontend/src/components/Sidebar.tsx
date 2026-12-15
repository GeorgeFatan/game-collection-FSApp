import { useEffect, useState, useRef } from "react";

const API_URL = import.meta.env.VITE_API_BASE_URL;

export default function Sidebar() {
  const token = localStorage.getItem("token");
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState(""); // New state for username

  // avatar
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isOpen, setIsOpen] = useState(true);

  // useState for counter fav games
  const [favoriteCount, setFavoriteCount] = useState(0);

  useEffect(() => {
    fetch(`${API_URL}/me`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
      .then((res) => res.json())
      .then((data) => {
        setEmail(data.email); // Set the email state
        setUsername(data.username); // Set the username state
        setAvatarUrl(data.avatarUrl);
      });
  }, [token]);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 1700) {
        setIsOpen(false);
      } else {
        setIsOpen(true);
      }
    };

    handleResize(); // this check the initial size of the window
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const fetchFavoriteCount = () => {
    const token = localStorage.getItem("token");

    fetch(`${API_URL}/games/favorites/count`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
      .then((res) => res.json())
      .then((data) => setFavoriteCount(data))
      .catch(() => setFavoriteCount(0));
  };
  useEffect(() => {
    fetchFavoriteCount();
  }, [token]);

  if (!token || token === "undefined") {
    return null;
  }

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("file", file);

    const res = await fetch(`${API_URL}/users/upload-avatar`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: formData,
    });
    const data = await res.json();
    setAvatarUrl(data.url);
  }

  const greetingName = username || email.split("@")[0]; // Use username if available, otherwise use email prefix

  return (
    <>
      {/* Hamburger icon */}
      <button
        className="hamburger-btn p-3 text-white bg-gray-800 fixed top-2 left-2 z-50 rounded"
        onClick={() => setIsOpen(!isOpen)}
      >
        ☰
      </button>

      <aside className={`sidebar ${isOpen ? "open" : "closed"}`}>
        {/* Header */}
        <div className="sidebar-header">
          <div className="sidebar-logo">🎮</div>
          <span className="sidebar-title">GameShelf</span>
        </div>

        {/*Greating LOL*/}
        {greetingName && (
          <div
            style={{
              marginTop: "15px",
              marginLeft: "10px",
              marginBottom: "10px",
            }}
          >
            <p style={{ marginBottom: "8px" }}>Hello, {greetingName}</p>

            <input
              type="file"
              accept="image/*"
              ref={fileInputRef}
              style={{ display: "none" }}
              onChange={handleFileChange}
            />

            {/* Poza de profil */}
            {avatarUrl && (
              <img
                src={avatarUrl}
                alt="Profile"
                onClick={() => fileInputRef.current?.click()}
                style={{
                  width: "60px",
                  height: "60px",
                  borderRadius: "50%",
                  objectFit: "cover",
                  border: "2px solid #f7eeff",
                  marginLeft: "90px",
                  cursor: "pointer",
                  marginBottom: "-45px",
                }}
              />
            )}
          </div>
        )}

        {/* NavBar content */}
        <div className="sidebar-content">
          <nav className="sidebar-nav">
            <a href="/shelf" className="sidebar-link">
              🕹️ Home Page
            </a>
            <a href="/add-game" className="sidebar-link">
              ➕ Add Game
            </a>
            <a href="/favorites" className="sidebar-link">
              ⭐ Favorite Games ({favoriteCount})
            </a>
          </nav>
        </div>

        {/* Footer */}
        <div className="sidebar-footer">
          GameShelfCollection
          <a
            href="/about"
            className="sidebar-link"
            style={{ marginLeft: "10px" }}
          >
            ⓘ About
          </a>
        </div>
      </aside>
    </>
  );
}
