import { useAuth } from "../context/AuthContext";

const Dashboard = () => {
  const { user, logout } = useAuth();

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error("Logout failed:", error.message);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-10">
      <h1 className="text-3xl font-bold">Welcome to HirePilot</h1>

      <p className="mt-4">Logged in as: {user?.email}</p>

      <button
        onClick={handleLogout}
        className="mt-6 bg-red-600 text-white px-5 py-2 rounded"
      >
        Logout
      </button>
    </div>
  );
};

export default Dashboard;
