export const initialMenuItems = [
  {
    id: 1,
    name: 'Nasi Goreng',
    category: 'Makanan',
    price: 15000,
    icon: '🍳',
    description: 'Nasi goreng bumbu spesial dengan telur ceplok dan kerupuk renyah.',
    image: null
  },
  {
    id: 2,
    name: 'Mie Goreng',
    category: 'Makanan',
    price: 17000,
    icon: '🍜',
    description: 'Mie goreng gurih dengan bumbu racikan, sayuran segar, dan telur.',
    image: null
  },
  {
    id: 3,
    name: 'Roti Bakar',
    category: 'Makanan',
    price: 14000,
    icon: '🍞',
    description: 'Roti panggang empuk dengan lumeran selai cokelat dan keju parut.',
    image: null
  },
  {
    id: 4,
    name: 'Es Teh',
    category: 'Minuman',
    price: 5000,
    icon: '🧋',
    description: 'Teh melati wangi segar disajikan dingin manis melegakan.',
    image: null
  },
  {
    id: 5,
    name: 'Kopi Susu',
    category: 'Minuman',
    price: 18000,
    icon: '☕',
    description: 'Espresso robusta mantap berpadu susu kental manis creamy gurih.',
    image: null
  },
  {
    id: 6,
    name: 'Jeruk Dingin',
    category: 'Minuman',
    price: 8000,
    icon: '🍊',
    description: 'Perasan jeruk asli murni kaya vitamin C dengan es batu segar.',
    image: null
  },
];

export const initialTransactions = [
  {
    id: 'TRX001',
    table: 8,
    status: 'Lunas',
    cashier: 'Aisyah (Kasir)',
    paymentMethod: 'Tunai (Cash)',
    notes: 'Pedas sedang, kerupuk dipisah',
    time: '11:20',
    date: '14 Nov 2026',
    items: [
      { name: 'Nasi Goreng', qty: 2, price: 15000 },
      { name: 'Es Teh', qty: 2, price: 5000 }
    ]
  },
  {
    id: 'TRX002',
    table: 5,
    status: 'Belum Lunas',
    cashier: 'Budi (Kasir)',
    paymentMethod: 'QRIS',
    notes: 'Es teh tawar tanpa gula',
    time: '11:45',
    date: '14 Nov 2026',
    items: [
      { name: 'Nasi Goreng', qty: 1, price: 15000 },
      { name: 'Es Teh', qty: 2, price: 5000 }
    ]
  },
  {
    id: 'TRX003',
    table: 3,
    status: 'Lunas',
    cashier: 'Aisyah (Kasir)',
    paymentMethod: 'Transfer Bank',
    notes: 'Roti bakar coklat keju lumer',
    time: '12:05',
    date: '14 Nov 2026',
    items: [
      { name: 'Nasi Goreng', qty: 2, price: 15000 }
    ]
  }
];

export function formatRp(n) {
  return 'Rp' + (n || 0).toLocaleString('id-ID').replace(/,/g, '.');
}

export function calcTrxTotal(trx) {
  if (!trx || !trx.items) return 0;
  return trx.items.reduce((s, i) => s + (i.qty || 0) * (i.price || 0), 0);
}
