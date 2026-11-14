import React from 'react';
import { LogOut } from 'lucide-react';

export default function Navbar({ activeTab, onSelectTab, onLogout }) {
  return (
    <nav className="top-nav">
      <div className="logo">
        <img
          src="/assets/logo-horizontal.png"
          onError={(e) => { e.target.src = '/logo-horizontal.png'; }}
          alt="Eldu Saji"
          className="logo-img-h"
        />
      </div>

      <div className="top-nav-links">
        <button
          type="button"
          className={`nav-link ${activeTab === 'pesanan' ? 'active' : ''}`}
          onClick={() => onSelectTab('pesanan')}
        >
          Pesanan
        </button>
        <button
          type="button"
          className={`nav-link ${activeTab === 'pembayaran' ? 'active' : ''}`}
          onClick={() => onSelectTab('pembayaran')}
        >
          Pembayaran
        </button>
        <button
          type="button"
          className={`nav-link ${activeTab === 'riwayat' ? 'active' : ''}`}
          onClick={() => onSelectTab('riwayat')}
        >
          Riwayat
        </button>
      </div>

      <div className="user-area">
        <div className="avatar">P</div>
        <span className="user-name">Pegawai</span>
        <button
          type="button"
          className="logout-btn"
          onClick={onLogout}
          title="Keluar"
        >
          <LogOut size={16} />
        </button>
      </div>
    </nav>
  );
}
