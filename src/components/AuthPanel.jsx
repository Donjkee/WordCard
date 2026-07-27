import { useAuth } from "../contexts/AuthContext";

export default function AuthPanel() {
  const { user, signOut } = useAuth();

  return (
    <div className="auth-panel">
      <span className="auth-email">{user.email}</span>
      <button onClick={() => signOut()}>Вийти</button>
    </div>
  );
}
