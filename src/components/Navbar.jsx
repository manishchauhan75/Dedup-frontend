import { Link } from 'react-router-dom';
import { Layers, Plus } from 'lucide-react';

const Navbar = () => {
  return (
    <nav className="bg-white border-b border-gray-200">
      <div className="h-1 bg-gradient-to-r from-brand via-violet-500 to-sky-500" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link to="/" className="flex items-center space-x-3">
            <Layers className="w-8 h-8 text-brand" />
            <span className="text-xl font-bold text-gray-900">Dedup Service</span>
          </Link>
          <div className="flex items-center space-x-3">
            <Link
              to="/"
              className="flex items-center space-x-2 bg-brand hover:bg-brand-hover text-white px-4 py-2 rounded-lg transition-colors"
            >
              <Plus className="w-5 h-5" />
              <span>Run Detection</span>
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
