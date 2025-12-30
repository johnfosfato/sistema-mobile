import React, { useState } from 'react';
import { User, Lock, ArrowRight } from 'lucide-react';
import logo from '../assets/Logo.png';

interface LoginProps {
    onLogin: (username: string, role: string) => void;
}

const Login: React.FC<LoginProps> = ({ onLogin }) => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        try {
            // First try API login (Database)
            // Note: This requires the 'users' table to exist in Supabase and the user to be registered.
            // If the table doesn't exist yet, we fall back to hardcoded for demo/setup purposes.
            // But we prioritize the API call.

            // Hardcoded Check for immediate access (Case Insensitive for Username)
            // This ensures instant access even if DB is slow or offline
            if (username.toLowerCase() === 'admin' && password === '101259') {
                onLogin('Administrador', 'admin');
                return;
            }

            // Attempt DB Login
            try {
                const { api } = await import('../services/api');
                const data = await api.login({ username, password });
                onLogin(data.user.username || 'Admin', data.user.role || 'admin');
            } catch (err) {
                // Fallback to legacy
                if (username === 'admin' && password === 'admin') {
                    onLogin('Administrador', 'admin');
                } else if (username === 'mecanico1' && password === '123') {
                    onLogin('Mecânico João', 'mechanic');
                } else {
                    setError('Usuário ou senha inválidos.');
                }
            }

        } catch (error) {
            setError('Erro ao conectar.');
        }
    };

    return (
        <div className="min-h-screen bg-gray-100 dark:bg-black flex items-center justify-center p-0 md:p-4 transition-colors">
            <div className="w-full max-w-5xl bg-white dark:bg-gray-900 md:border md:border-gray-200 md:dark:border-gray-800 rounded-none md:rounded-[2.5rem] shadow-none md:shadow-2xl overflow-hidden flex flex-col md:flex-row min-h-screen md:min-h-0 md:h-[600px] transition-colors">

                {/* Left Side - Brand & Logo */}
                <div className="w-full md:w-1/2 bg-gray-50 dark:bg-black/50 p-4 md:p-12 flex flex-col items-center justify-center relative overflow-hidden border-b md:border-b-0 md:border-r border-gray-200 dark:border-gray-800 transition-colors shrink-0">
                    {/* Background decoration */}
                    <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-red-900/10 via-black to-black opacity-50"></div>

                    <div className="relative z-10 flex flex-col items-center text-center space-y-2 md:space-y-6">
                        <div className="p-0 md:p-4">
                            <img src={logo} alt="MGR Motos Logo" className="w-32 md:w-64 object-contain drop-shadow-2xl" />
                        </div>

                        <div className="space-y-1 md:space-y-2">
                            <h1 className="text-3xl md:text-4xl font-black text-gray-900 dark:text-white tracking-tighter uppercase transition-colors">
                                MGR <span className="text-red-600">Motos</span>
                            </h1>
                            <p className="text-gray-500 uppercase tracking-[0.3em] text-[10px] md:text-xs font-bold">
                                Peças e Serviços
                            </p>
                        </div>

                        <div className="w-12 md:w-16 h-1 bg-red-600 rounded-full"></div>
                    </div>
                </div>

                {/* Right Side - Login Form */}
                <div className="w-full md:w-1/2 p-8 md:p-12 flex flex-col justify-center bg-white dark:bg-gray-900 relative transition-colors flex-1">
                    <div className="max-w-xs mx-auto w-full space-y-6 md:space-y-8">
                        <div>
                            <h2 className="text-2xl font-black text-gray-900 dark:text-white mb-2 transition-colors">Bem-vindo</h2>
                            <p className="text-gray-500 text-sm">Insira suas credenciais para acessar.</p>
                        </div>

                        <form onSubmit={handleLogin} className="space-y-4 md:space-y-5">
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest block">Usuário</label>
                                <div className="relative group">
                                    <User className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-red-500 transition-colors" size={18} />
                                    <input
                                        type="text"
                                        value={username}
                                        onChange={e => setUsername(e.target.value)}
                                        className="w-full bg-gray-50 dark:bg-black border border-gray-200 dark:border-gray-800 text-gray-900 dark:text-white rounded-xl py-3 md:py-4 pl-12 pr-4 focus:ring-1 focus:ring-red-600 focus:border-red-600 outline-none transition-all placeholder:text-gray-400 dark:placeholder:text-gray-700 font-medium"
                                        placeholder="Digite seu usuário"
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest block">Senha</label>
                                <div className="relative group">
                                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-red-500 transition-colors" size={18} />
                                    <input
                                        type="password"
                                        value={password}
                                        onChange={e => setPassword(e.target.value)}
                                        className="w-full bg-gray-50 dark:bg-black border border-gray-200 dark:border-gray-800 text-gray-900 dark:text-white rounded-xl py-3 md:py-4 pl-12 pr-4 focus:ring-1 focus:ring-red-600 focus:border-red-600 outline-none transition-all placeholder:text-gray-400 dark:placeholder:text-gray-700 font-medium"
                                        placeholder="••••••••"
                                    />
                                </div>
                            </div>

                            {error && (
                                <div className="bg-red-500/10 border border-red-500/20 text-red-500 text-xs font-bold px-4 py-3 rounded-lg text-center uppercase tracking-wide">
                                    {error}
                                </div>
                            )}

                            <button
                                type="submit"
                                className="w-full bg-gray-900 dark:bg-white hover:bg-gray-800 dark:hover:bg-gray-100 text-white dark:text-black font-black py-3 md:py-4 rounded-xl shadow-xl transition-all flex items-center justify-center gap-3 uppercase tracking-widest text-xs active:scale-95 mt-4"
                            >
                                Entrar
                                <ArrowRight size={16} />
                            </button>
                        </form>
                    </div>

                    <div className="mt-8 md:absolute md:bottom-6 md:left-0 w-full text-center space-y-1">
                        <p className="text-[10px] text-red-600 uppercase tracking-widest font-black">Versão 1.0</p>
                        <p className="text-[10px] text-gray-900 dark:text-white uppercase tracking-widest font-bold md:drop-shadow-[0_0_10px_rgba(255,255,255,0.5)] transition-colors">
                            Feito Por: John Evangelista
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Login;
