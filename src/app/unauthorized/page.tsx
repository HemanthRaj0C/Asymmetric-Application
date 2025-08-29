export default function UnauthorizedPage() {
  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="text-center space-y-4">
        <h1 className="text-2xl font-semibold">Access Denied</h1>
        <p className="text-gray-600 max-w-md">You are signed in but do not have admin access. Contact the team to be added.</p>
      </div>
    </div>
  );
}
