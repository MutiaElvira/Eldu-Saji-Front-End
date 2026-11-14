import React from 'react';
import { BarChart3, Utensils, Clock, LogOut } from 'lucide-react';

export default function Sidebar({ activeTab, onSelectTab, onLogout }) {
  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <img
          src="/assets/logo-horizontal.png"
          onError={(e) => { e.target.src = '/logo-horizontal.png'; }}
          alt="Eldu Saji"
          className="logo-img-h"
        />
      </div>

      <nav className="sidebar-nav">
        <button
          type="button"
          className={`sidebar-link ${activeTab === 'rekap' ? 'active' : ''}`}
          onClick={() => onSelectTab('rekap')}
        >
          <BarChart3 size={17} />
          Rekapitulasi
        </button>
        <button
          type="button"
          className={`sidebar-link ${activeTab === 'menu' ? 'active' : ''}`}
          onClick={() => onSelectTab('menu')}
        >
          <Utensils size={17} />
          Kelola Menu
        </button>
        <button
          type="button"
          className={`sidebar-link ${activeTab === 'riwayat' ? 'active' : ''}`}
          onClick={() => onSelectTab('riwayat')}
        >
          <Clock size={17} />
          Riwayat Transaksi
        </button>
      </nav>

      <div className="sidebar-bottom">
        <div className="sidebar-user">
          <div className="avatar" style={{ background: '#0F172A', width: 34, height: 34, fontSize: 13 }}>
            O
          </div>
          <div className="sidebar-user-info">
            <div className="uname">Owner</div>
            <div className="urole">Akses penuh</div>
          </div>
        </div>
        <button
          type="button"
          className="sidebar-logout"
          onClick={onLogout}
        >
          <LogOut size={14} />
          Keluar
        </button>
      </div>
    </aside>
  );
}
