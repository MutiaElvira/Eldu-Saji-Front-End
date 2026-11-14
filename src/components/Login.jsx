import React, { useState } from 'react';
import { User, Lock, ArrowRight, Eye, EyeOff, Star } from 'lucide-react';

export default function Login({ onLogin }) {
  const [role, setRole] = useState('kasir'); // 'kasir' (Pegawai) | 'manajemen' (Owner)
  const [username, setUsername] = useState('pegawai');
  const [password, setPassword] = useState('12345');
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    const u = username.trim().toLowerCase();
    if (!u || !password) {
      setError('Harap lengkapi username dan password.');
      return;
    }

    if (role === 'kasir') {
      if (u === 'pegawai' && password === '12345') {
        setError('');
        onLogin('pegawai');
      } else {
        setError('Username atau password salah.');
      }
    } else {
      if ((u === 'owner' || u === 'owner@eldusaji.com') && password === '12345') {
        setError('');
        onLogin('owner');
      } else {
        setError('Username atau password salah.');
      }
    }
  };

  const handleRoleChange = (newRole) => {
    setRole(newRole);
    setError('');
    if (newRole === 'kasir') {
      setUsername('pegawai');
      setPassword('12345');
    } else {
      setUsername('owner');
      setPassword('12345');
    }
  };

  return (
    <div id="login-page">
      {/* Header Logo di Luar Card Tanpa Background Putih */}
      <div className="login-header">
        <img
          src="/logo-vertical.png"
          onError={(e) => { e.target.src = '/assets/logo-vertical.png'; }}
          alt="Eldu Saji"
          className="logo-img-v"
        />
        <div className="store-title">ELDU-SAJI Coffee &amp; Eatery</div>
        <div className="store-sub">Jl. Bangau Sakti, Pekanbaru</div>
      </div>

      {/* Card Form Login */}
      <div className="login-card">
        {/* Role Tabs */}
        <div className="role-tabs">
          <button
            type="button"
            className={`role-tab ${role === 'kasir' ? 'active' : ''}`}
            onClick={() => handleRoleChange('kasir')}
          >
            <User size={15} />
            Pegawai
          </button>
          <button
            type="button"
            className={`role-tab ${role === 'manajemen' ? 'active' : ''}`}
            onClick={() => handleRoleChange('manajemen')}
          >
            <Star size={15} />
            Owner
          </button>
        </div>

        {error && <div className="error-msg" style={{ display: 'block' }}>{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <div className="label-row">
              <label>Username</label>
            </div>
            <div className="input-wrap">
              <User className="input-icon" size={16} />
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Masukkan username"
                autoComplete="username"
              />
            </div>
          </div>

          <div className="form-group">
            <div className="label-row">
              <label>Password</label>
            </div>
            <div className="input-wrap">
              <Lock className="input-icon" size={16} />
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Masukkan password"
                autoComplete="current-password"
              />
              <button
                type="button"
                className="eye-btn"
                onClick={() => setShowPassword(!showPassword)}
                title={showPassword ? 'Sembunyikan password' : 'Lihat password'}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <div className="remember-row">
            <input
              type="checkbox"
              id="remember"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
            />
            <label htmlFor="remember">Ingat perangkat ini</label>
          </div>

          <button type="submit" className="btn-login">
            Masuk ke Sistem
            <ArrowRight size={16} strokeWidth={2.5} />
          </button>
        </form>
      </div>

      <div className="login-footer-txt">
        ELDU-SAJI Coffee &amp; Eatery &bull; Jl. Bangau Sakti, Pekanbaru
      </div>
    </div>
  );
}
