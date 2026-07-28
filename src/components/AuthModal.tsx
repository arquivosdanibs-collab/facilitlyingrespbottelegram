import React, { useState } from 'react';
import { User } from '../types';
import { api } from '../services/api';
import { Zap, X, Lock, Mail, User as UserIcon, CheckCircle2 } from 'lucide-react';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoginSuccess: (user: User) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  onLoginSuccess,
}) => {
  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState('Gestor Facilitlying');
  const [email, setEmail] = useState('admin@facilitlying.com.br');
  const [password, setPassword] = useState('123456');
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (isRegister) {
        const res = await api.register(name, email, password);
        if (res.token) {
          localStorage.setItem('facilitlying_token', res.token);
        }
        onLoginSuccess(res.user);
      } else {
        const res = await api.login(email, password);
        if (res.token) {
          localStorage.setItem('facilitlying_token', res.token);
        }
        onLoginSuccess(res.user);
      }
      onClose();
    } catch (err: any) {
      alert(err.message || 'Erro na autenticação.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-[#1e293b] border border-slate-700 rounded-2xl max-w-sm w-full p-6 space-y-5 shadow-2xl relative text-left">
        
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-white"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-sky-500/10 text-sky-400 flex items-center justify-center mx-auto border border-sky-500/20">
            <Zap className="w-6 h-6" />
          </div>
          <h2 className="text-xl font-bold text-white">
            {isRegister ? 'Criar Conta no Facilitlying' : 'Acessar o Facilitlying'}
          </h2>
          <p className="text-xs text-slate-400">
            Plataforma de Automação de Marketing com IA e Leads WhatsApp
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
          
          {isRegister && (
            <div>
              <label className="block text-slate-300 font-bold mb-1">Nome Completo</label>
              <div className="relative">
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3.5 py-2 pl-9 rounded-lg bg-slate-800/50 border border-slate-700 text-white focus:outline-none focus:border-sky-500"
                />
                <UserIcon className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
              </div>
            </div>
          )}

          <div>
            <label className="block text-slate-300 font-bold mb-1">E-mail do Administrador</label>
            <div className="relative">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3.5 py-2 pl-9 rounded-lg bg-slate-800/50 border border-slate-700 text-white focus:outline-none focus:border-sky-500"
              />
              <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
            </div>
          </div>

          <div>
            <label className="block text-slate-300 font-bold mb-1">Senha de Acesso</label>
            <div className="relative">
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3.5 py-2 pl-9 rounded-lg bg-slate-800/50 border border-slate-700 text-white focus:outline-none focus:border-sky-500"
              />
              <Lock className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs transition-all shadow-lg"
          >
            {isRegister ? 'Cadastrar Minha Conta' : 'Entrar no Sistema'}
          </button>

          <div className="text-center pt-2">
            <button
              type="button"
              onClick={() => setIsRegister(!isRegister)}
              className="text-xs text-sky-400 hover:underline"
            >
              {isRegister ? 'Já possui conta? Clique para entrar' : 'Não tem conta? Cadastre-se gratuitamente'}
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};
