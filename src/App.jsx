import React, { useState, useEffect } from 'react';
import Login from './components/Login';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import PesananPage from './components/PesananPage';
import PembayaranPage from './components/PembayaranPage';
import RiwayatPegawaiPage from './components/RiwayatPegawaiPage';
import RekapitulasiPage from './components/RekapitulasiPage';
import KelolaMenuPage from './components/KelolaMenuPage';
import RiwayatOwnerPage from './components/RiwayatOwnerPage';
import { initialMenuItems, initialTransactions } from './data/initialData';
import { supabase, isSupabaseConfigured } from './lib/supabase';

export default function App() {
  const [currentUser, setCurrentUser] = useState(null); // 'pegawai' | 'owner' | null
  const [pegawaiTab, setPegawaiTab] = useState('pesanan');
  const [ownerTab, setOwnerTab] = useState('rekap');

  // Core Data
  const [menuItems, setMenuItems] = useState(initialMenuItems);
  const [transactions, setTransactions] = useState(initialTransactions);
  const [nextTrxNum, setNextTrxNum] = useState(4);
  const [nextMenuId, setNextMenuId] = useState(7);

  // Toast Notification
  const [toast, setToast] = useState({ show: false, message: '', type: '' });

  const showToast = (message, type = '') => {
    setToast({ show: true, message, type });
    setTimeout(() => {
      setToast({ show: false, message: '', type: '' });
    }, 3000);
  };

  // ─── SUPABASE INTEGRATION (Jika URL & Anon Key diisi) ───
  useEffect(() => {
    if (isSupabaseConfigured && supabase) {
      // Ambil data menu dari tabel 'menu_items'
      supabase
        .from('menu_items')
        .select('*')
        .then(({ data, error }) => {
          if (!error && data && data.length > 0) {
            setMenuItems(data);
          }
        });

      // Ambil data transaksi dari tabel 'transactions'
      supabase
        .from('transactions')
        .select('*')
        .order('id', { ascending: false })
        .then(({ data, error }) => {
          if (!error && data && data.length > 0) {
            setTransactions(data);
          }
        });
    }
  }, []);

  // ─── HANDLERS ───
  const handleLogin = (userRole) => {
    setCurrentUser(userRole);
    if (userRole === 'pegawai') {
      setPegawaiTab('pesanan');
    } else {
      setOwnerTab('rekap');
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
  };

  const handleSaveOrder = (newOrder) => {
    const id = 'TRX' + String(nextTrxNum).padStart(3, '0');
    setNextTrxNum((prev) => prev + 1);

    const fullTrx = {
      id,
      table: newOrder.table,
      status: newOrder.status || 'Belum Lunas',
      cashier: newOrder.cashier || 'Pegawai (Kasir 1)',
      date: newOrder.date,
      time: newOrder.time,
      notes: newOrder.notes || '',
      paymentMethod: newOrder.paymentMethod || 'Tunai (Cash)',
      items: newOrder.items
    };

    setTransactions((prev) => [fullTrx, ...prev]);

    // Jika Supabase aktif, simpan juga ke database
    if (isSupabaseConfigured && supabase) {
      supabase.from('transactions').insert([fullTrx]).then();
    }

    showToast(`Pesanan ${id} berhasil disimpan!`, 'success');
  };

  const handleUpdateStatus = (trxId, newStatus) => {
    setTransactions((prev) =>
      prev.map((t) => (t.id === trxId ? { ...t, status: newStatus } : t))
    );

    // Sync ke Supabase jika aktif
    if (isSupabaseConfigured && supabase) {
      supabase
        .from('transactions')
        .update({ status: newStatus })
        .eq('id', trxId)
        .then();
    }
  };

  const handleAddMenu = (newMenu) => {
    const created = { ...newMenu, id: nextMenuId };
    setNextMenuId((prev) => prev + 1);
    setMenuItems((prev) => [...prev, created]);

    if (isSupabaseConfigured && supabase) {
      supabase.from('menu_items').insert([created]).then();
    }
  };

  const handleUpdateMenu = (updatedMenu) => {
    setMenuItems((prev) =>
      prev.map((m) => (m.id === updatedMenu.id ? updatedMenu : m))
    );

    if (isSupabaseConfigured && supabase) {
      supabase
        .from('menu_items')
        .update(updatedMenu)
        .eq('id', updatedMenu.id)
        .then();
    }
  };

  const handleDeleteMenu = (id) => {
    setMenuItems((prev) => prev.filter((m) => m.id !== id));

    if (isSupabaseConfigured && supabase) {
      supabase.from('menu_items').delete().eq('id', id).then();
    }
  };

  // ─── RENDER ───
  if (!currentUser) {
    return (
      <>
        <Login onLogin={handleLogin} />
        {toast.show && (
          <div className={`toast show ${toast.type}`}>{toast.message}</div>
        )}
      </>
    );
  }

  return (
    <div>
      {/* Pegawai Role View */}
      {currentUser === 'pegawai' && (
        <div id="pegawai-shell">
          <Navbar
            activeTab={pegawaiTab}
            onSelectTab={setPegawaiTab}
            onLogout={handleLogout}
          />
          {pegawaiTab === 'pesanan' && (
            <PesananPage
              menuItems={menuItems}
              onSaveOrder={handleSaveOrder}
              showToast={showToast}
            />
          )}
          {pegawaiTab === 'pembayaran' && (
            <PembayaranPage
              transactions={transactions}
              onUpdateStatus={handleUpdateStatus}
              showToast={showToast}
            />
          )}
          {pegawaiTab === 'riwayat' && (
            <RiwayatPegawaiPage transactions={transactions} />
          )}
        </div>
      )}

      {/* Owner Role View */}
      {currentUser === 'owner' && (
        <div id="owner-shell" className="app-shell">
          <Sidebar
            activeTab={ownerTab}
            onSelectTab={setOwnerTab}
            onLogout={handleLogout}
          />
          <main className="main-content with-sidebar">
            {ownerTab === 'rekap' && (
              <RekapitulasiPage
                transactions={transactions}
                onGoToRiwayat={() => setOwnerTab('riwayat')}
              />
            )}
            {ownerTab === 'menu' && (
              <KelolaMenuPage
                menuItems={menuItems}
                onAddMenu={handleAddMenu}
                onUpdateMenu={handleUpdateMenu}
                onDeleteMenu={handleDeleteMenu}
                showToast={showToast}
              />
            )}
            {ownerTab === 'riwayat' && (
              <RiwayatOwnerPage transactions={transactions} />
            )}
          </main>
        </div>
      )}

      {/* Floating Toast Notification */}
      {toast.show && (
        <div className={`toast show ${toast.type}`}>{toast.message}</div>
      )}
    </div>
  );
}
