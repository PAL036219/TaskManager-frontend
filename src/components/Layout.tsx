import { Outlet, Link, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { LayoutDashboard, LogOut, CheckSquare } from 'lucide-react';
import { logout } from '../store/authSlice';
import { RootState } from '../store';

const Layout = () => {
  const dispatch = useDispatch();
  const location = useLocation();
  const { user } = useSelector((state: RootState) => state.auth);

  return (
    <div className="flex h-screen bg-dark-900">
      {/* Sidebar */}
      <div className="w-64 border-r border-dark-600 bg-dark-800 flex flex-col">
        <div className="p-6 border-b border-dark-600">
          <h1 className="text-xl font-bold text-primary-400 flex items-center gap-2">
            <CheckSquare className="w-6 h-6" />
            ProjectMaster
          </h1>
        </div>
        
        <nav className="flex-1 p-4 space-y-2">
          <Link
            to="/"
            className={`sidebar-link ${location.pathname === '/' ? 'active' : ''}`}
          >
            <LayoutDashboard className="w-5 h-5" />
            Dashboard
          </Link>
        </nav>

        <div className="p-4 border-t border-dark-600">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-full bg-primary-600 flex items-center justify-center text-white font-bold">
              {user?.name?.charAt(0).toUpperCase()}
            </div>
            <div>
              <p className="text-sm font-medium text-slate-100">{user?.name}</p>
              <p className="text-xs text-slate-400 truncate w-32">{user?.email}</p>
            </div>
          </div>
          <button
            onClick={() => dispatch(logout())}
            className="w-full flex items-center gap-2 text-slate-400 hover:text-red-400 px-4 py-2 rounded-lg hover:bg-dark-700 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-auto bg-dark-900">
        <Outlet />
      </div>
    </div>
  );
};

export default Layout;
