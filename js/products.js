const PRODUCTS = [
  {
    id: 'hexa-001',
    name: 'Hexagon Wall Charger 33W GaN',
    category: 'Charger',
    price: 125000,
    originalPrice: 175000,
    rating: 4.8,
    reviews: 124,
    stock: 999999,
    badge: 'BEST SELLER',
    badgeColor: 'blue',
    colors: ['Putih', 'Hitam'],
    image: 'WhatsApp Image 2026-01-22 at 07.50.59.jpeg',
    images: [
      'WhatsApp Image 2026-01-22 at 07.50.59.jpeg',
      'WhatsApp Image 2026-01-22 at 08.39.15.jpeg',
      'WhatsApp Image 2026-01-22 at 08.39.17.jpeg'
    ],
    description: 'Charger GaN (Gallium Nitride) ultra-compact dengan daya 33W. Lebih dingin, lebih kecil, dan lebih cepat dibanding charger biasa. Kompatibel dengan iPhone, Samsung, dan perangkat USB-C lainnya.',
    specs: [
      { label: 'Output Power', value: '33W Max' },
      { label: 'Port', value: 'USB-C + USB-A' },
      { label: 'Teknologi', value: 'GaN Fast Charging' },
      { label: 'Proteksi', value: 'Overheat, Overcharge' },
      { label: 'Input', value: '100-240V' }
    ],
    features: ['Fast Charging 33W', 'PD 3.0', 'Overload Protection', 'SNI Certified']
  },
  {
    id: 'hexa-002',
    name: 'Hexagon Cable Pro USB-C 1M',
    category: 'Kabel',
    price: 45000,
    originalPrice: 65000,
    rating: 4.7,
    reviews: 89,
    stock: 999999,
    badge: 'HOT',
    badgeColor: 'red',
    image: 'WhatsApp Image 2026-01-22 at 08.39.15.jpeg',
    images: [
      'WhatsApp Image 2026-01-22 at 08.39.15.jpeg',
      'WhatsApp Image 2026-01-22 at 07.50.59.jpeg',
      'WhatsApp Image 2026-01-22 at 08.39.17.jpeg'
    ],
    description: 'Kabel USB-C premium dengan anyaman Nylon tahan lama. Mendukung fast charging hingga 60W dan transfer data 480Mbps. Tersedia dalam berbagai warna.',
    specs: [
      { label: 'Panjang', value: '1 Meter' },
      { label: 'Maks. Charging', value: '60W' },
      { label: 'Transfer Data', value: '480 Mbps' },
      { label: 'Material', value: 'Nylon Braided Kevlar' },
      { label: 'Ketahanan', value: '50.000+ Tekukan' }
    ],
    features: ['60W Fast Charge', 'Nylon Braided', 'Data Transfer', 'Tahan Lama']
  },
  {
    id: 'hexa-004',
    name: 'Hexagon Bundle Starter Pack',
    category: 'Bundle',
    price: 155000,
    originalPrice: 220000,
    rating: 5.0,
    reviews: 56,
    stock: 999999,
    badge: 'HEMAT 30%',
    badgeColor: 'green',
    image: 'WhatsApp Image 2026-01-22 at 07.50.59.jpeg',
    images: [
      'WhatsApp Image 2026-01-22 at 07.50.59.jpeg',
      'WhatsApp Image 2026-01-22 at 08.39.15.jpeg'
    ],
    description: 'Paket hemat untuk perlengkapan harianmu. Berisi 1x Wall Charger 33W dan 1x Kabel USB-C Pro 1M. Lebih hemat dibanding beli satuan!',
    specs: [
      { label: 'Isi Paket', value: 'Charger 33W + Kabel C to C' },
      { label: 'Total Hemat', value: 'Rp 65.000' },
      { label: 'Garansi', value: '18 Bulan' }
    ],
    features: ['Lengkap', 'Pasti Cocok', 'Garansi Panjang', 'Packing Premium']
  }
];

// Helper to get product by ID
function getProductById(id) {
  return PRODUCTS.find(p => p.id === id);
}
