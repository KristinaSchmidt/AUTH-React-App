import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { logout } from "../../redux/slices/authSlice";
import { jwtDecode } from "jwt-decode";

function Profile() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const token = localStorage.getItem("token");
  const payload = token ? (() => { try { return jwtDecode(token); } catch { return null; } })() : null;

  const handleLogout = () => {
    dispatch(logout());
    navigate("/login");
  };

  return (
    <div style={{ padding: 24 }}>
      <h1 style={{ marginBottom: 8 }}>Profile</h1>
      {payload ? (
        <div style={{ marginBottom: 16 }}>
          <div><b>User ID:</b> {payload.sub || payload.user?.id || "—"}</div>
          <div><b>Email:</b> {payload.email || payload.user?.email || "—"}</div>
          <div><b>Token exp:</b> {payload.exp ? new Date(payload.exp * 1000).toLocaleString() : "—"}</div>
        </div>
      ) : (
        <p style={{ marginBottom: 16 }}>Not logged in.</p>
      )}

      <button onClick={handleLogout}>Logout</button>
    </div>
  );
}

export default Profile;