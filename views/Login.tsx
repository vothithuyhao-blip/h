import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Lock, Eye, EyeOff, Info } from 'lucide-react';

type Role = 'TEACHER' | 'PARENT' | 'STUDENT';
type Mode = 'LOGIN' | 'REGISTER';

const Login = () => {
  const navigate = useNavigate();
  const [role, setRole] = useState<Role>('PARENT');
  const [mode, setMode] = useState<Mode>('LOGIN'); // Default to LOGIN
  const [showPassword, setShowPassword] = useState(false);
  
  // Form State
  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('phuhuynh_demo');
  const [password, setPassword] = useState('123456');
  
  // Pre-fill demo data logic
  useEffect(() => {
    if (mode === 'LOGIN') {
        if (role === 'TEACHER') {
            setUsername('gvcn_demo');
        } else {
            setUsername('phuhuynh_demo');
        }
        setPassword('123456');
    } else {
        // Clear for register
        setUsername('');
        setPassword('');
        setFullName('');
    }
  }, [role, mode]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Simple validation
    if (!username || !password) return;
    if (mode === 'REGISTER' && !fullName) return;

    // Simulate success
    if (mode === 'REGISTER') {
        alert("Đăng ký thành công! Đang đăng nhập...");
    }

    // Routing Logic
    if (role === 'TEACHER') {
      navigate('/admin/dashboard');
    } else {
      navigate('/app/dashboard');
    }
  };

  return (
    <div className="min-h-screen bg-blue-600 flex flex-col items-center justify-center p-4">
      {/* App Header Outside Card */}
      <div className="text-center mb-8">
        <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">Quản Lý Lớp Chủ Nhiệm</h1>
        <p className="text-blue-100 text-sm md:text-base">Cổng thông tin kết nối Nhà trường & Gia đình</p>
      </div>

      <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-300">
        {/* Tabs */}
        <div className="flex text-sm font-bold border-b border-gray-200">
          <button
            onClick={() => setMode('LOGIN')}
            className={`flex-1 py-4 text-center transition-colors relative ${
              mode === 'LOGIN' ? 'text-blue-600' : 'text-gray-400 hover:text-gray-600'
            }`}
          >
            Đăng Nhập
            {mode === 'LOGIN' && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 rounded-t-full mx-10"></div>
            )}
          </button>
          <button
            onClick={() => setMode('REGISTER')}
            className={`flex-1 py-4 text-center transition-colors relative ${
              mode === 'REGISTER' ? 'text-blue-600' : 'text-gray-400 hover:text-gray-600'
            }`}
          >
            Đăng Ký
            {mode === 'REGISTER' && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 rounded-t-full mx-10"></div>
            )}
          </button>
        </div>

        <div className="p-6 md:p-8">
            {/* Info Box for Demo */}
            {mode === 'LOGIN' && (
                <div className="mb-6 p-3 bg-blue-50 text-blue-800 text-xs rounded border border-blue-100 flex items-start">
                    <Info className="w-4 h-4 mr-2 shrink-0 mt-0.5" />
                    <span>
                        <strong>Demo:</strong> Tài khoản mẫu đã được điền sẵn.
                    </span>
                </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
                {/* Full Name - Only for Register */}
                {mode === 'REGISTER' && (
                    <div className="space-y-1">
                        <label className="block text-sm font-semibold text-gray-700">Họ và tên</label>
                        <input
                            type="text"
                            required
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all placeholder-gray-400"
                            placeholder="Nguyễn Văn A"
                            value={fullName}
                            onChange={(e) => setFullName(e.target.value)}
                        />
                    </div>
                )}

                {/* Username */}
                <div className="space-y-1">
                    <label className="block text-sm font-semibold text-gray-700">Tên đăng nhập</label>
                    <input
                        type="text"
                        required
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all placeholder-gray-400"
                        placeholder="Nhập tên đăng nhập"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                    />
                </div>

                {/* Password */}
                <div className="space-y-1">
                    <label className="block text-sm font-semibold text-gray-700">Mật khẩu</label>
                    <div className="relative">
                        <input
                            type={showPassword ? "text" : "password"}
                            required
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all placeholder-gray-400"
                            placeholder="Nhập mật khẩu"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                        />
                        <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600"
                        >
                            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                    </div>
                </div>

                {/* Role Selection */}
                <div className="space-y-2 pt-2">
                    <label className="block text-sm font-semibold text-gray-700">Vai trò</label>
                    <div className="grid grid-cols-3 gap-2">
                        <button
                            type="button"
                            onClick={() => setRole('TEACHER')}
                            className={`py-2 px-1 text-sm rounded border transition-all ${
                                role === 'TEACHER' 
                                ? 'bg-gray-200 border-gray-300 font-bold text-gray-800' 
                                : 'bg-white border-gray-200 text-gray-500 hover:bg-gray-50'
                            }`}
                        >
                            Giáo viên
                        </button>
                        <button
                            type="button"
                            onClick={() => setRole('PARENT')}
                            className={`py-2 px-1 text-sm rounded border transition-all ${
                                role === 'PARENT' 
                                ? 'bg-gray-200 border-gray-300 font-bold text-gray-800' 
                                : 'bg-white border-gray-200 text-gray-500 hover:bg-gray-50'
                            }`}
                        >
                            Phụ huynh
                        </button>
                        <button
                            type="button"
                            onClick={() => setRole('STUDENT')}
                            className={`py-2 px-1 text-sm rounded border transition-all ${
                                role === 'STUDENT' 
                                ? 'bg-gray-200 border-gray-300 font-bold text-gray-800' 
                                : 'bg-white border-gray-200 text-gray-500 hover:bg-gray-50'
                            }`}
                        >
                            Học sinh
                        </button>
                    </div>
                </div>

                {/* Submit Button */}
                <div className="pt-4">
                    <button
                        type="submit"
                        className="w-full py-3 bg-green-700 hover:bg-green-800 text-white font-bold rounded-lg shadow-md transition-colors text-sm uppercase tracking-wide"
                    >
                        {mode === 'LOGIN' ? 'Đăng nhập' : 'Đăng ký'}
                    </button>
                </div>
            </form>
        </div>
      </div>
    </div>
  );
};

export default Login;