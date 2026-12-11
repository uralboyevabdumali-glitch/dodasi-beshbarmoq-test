import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { CardSkeleton } from '../ui/Skeleton';

export default function ProtectedRoute({ children, requireSuperAdmin = false, requireRestaurant = false }) {
  const { session, isSuperAdmin, memberships, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F8F9FA] flex items-center justify-center p-6">
        <div className="w-full max-w-md space-y-4">
          <CardSkeleton />
          <CardSkeleton />
        </div>
      </div>
    );
  }

  if (!session) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (requireSuperAdmin && !isSuperAdmin) {
    return <Navigate to="/admin" replace />;
  }

  if (requireRestaurant && !isSuperAdmin && memberships.length === 0) {
    return (
      <div className="min-h-screen bg-[#F8F9FA] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white rounded-2xl border border-gray-200 p-6 text-center shadow-card">
          <h2 className="text-lg font-semibold text-gray-900">No Restaurant Assigned</h2>
          <p className="text-sm text-gray-500 mt-2">
            Your account is authenticated, but you have not been assigned to a restaurant yet. Contact your platform administrator.
          </p>
        </div>
      </div>
    );
  }

  return children;
}
