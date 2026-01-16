import { Recipe, Category, User } from './types';

export const MOCK_CATEGORIES: Category[] = [
  { id: '1', name: 'Kahvaltı', icon: '🍳' },
  { id: '2', name: 'Ana Yemek', icon: '🥘' },
  { id: '3', name: 'Tatlı', icon: '🍰' },
  { id: '4', name: 'Vegan', icon: '🥗' },
  { id: '5', name: 'Hızlı Atıştırmalık', icon: '🥪' },
];

export const MOCK_USERS: User[] = [
  { id: 'u1', name: 'John Doe', email: 'user@stitch.com', role: 'user', favorites: [] },
  { id: 'admin1', name: 'Admin Alice', email: 'admin@stitch.com', role: 'admin', favorites: [] },
];

export const MOCK_RECIPES: Recipe[] = [
  {
    id: 'r1',
    title: 'Geleneksel Menemen',
    description: 'Sabah kahvaltılarının vazgeçilmezi. Domates, biber ve yumurtanın muhteşem uyumu.',
    authorId: 'u1',
    authorName: 'John Doe',
    image: 'https://images.unsplash.com/photo-1596797038530-2c107229654b?auto=format&fit=crop&q=80&w=800',
    categoryId: '1',
    status: 'published',
    prepTime: 15,
    likes: 120,
    ingredients: [
      { name: 'Domates', amount: '3 adet' },
      { name: 'Yeşil Biber', amount: '4 adet' },
      { name: 'Yumurta', amount: '3 adet' },
      { name: 'Sıvı Yağ', amount: '2 yemek kaşığı' }
    ],
    steps: [
      { order: 1, description: 'Biberleri doğrayın ve yağda kavurun.' },
      { order: 2, description: 'Kabukları soyulmuş domatesleri ekleyin.' },
      { order: 3, description: 'Yumurtaları kırın ve karıştırın.' }
    ]
  },
  {
    id: 'r2',
    title: 'Otlu Peynirli Omlet',
    description: 'Pratik ve doyurucu bir seçenek. İstediğiniz yeşilliklerle zenginleştirin.',
    authorId: 'u2',
    authorName: 'Jane Smith',
    image: 'https://images.unsplash.com/photo-1510693206972-df098062cb71?auto=format&fit=crop&q=80&w=800',
    categoryId: '1',
    status: 'published',
    prepTime: 10,
    likes: 85,
    ingredients: [
      { name: 'Yumurta', amount: '2 adet' },
      { name: 'Beyaz Peynir', amount: '50g' },
      { name: 'Maydanoz', amount: '1 tutam' }
    ],
    steps: [
      { order: 1, description: 'Yumurtaları çırpın.' },
      { order: 2, description: 'Peynir ve maydanozu ekleyin.' },
      { order: 3, description: 'Tavada pişirin.' }
    ]
  },
  {
    id: 'r3',
    title: 'Köz Domates Çorbası',
    description: 'Fırınlanmış domateslerin eşsiz aromasıyla hazırlanan sıcak bir başlangıç.',
    authorId: 'u1',
    authorName: 'John Doe',
    image: 'https://images.unsplash.com/photo-1547592166-23acbe3a624b?auto=format&fit=crop&q=80&w=800',
    categoryId: '2',
    status: 'published',
    prepTime: 45,
    likes: 230,
    ingredients: [
      { name: 'Domates', amount: '1 kg' },
      { name: 'Sarımsak', amount: '3 diş' },
      { name: 'Zeytinyağı', amount: 'yarım çay bardağı' }
    ],
    steps: [
      { order: 1, description: 'Domatesleri fırınlayın.' },
      { order: 2, description: 'Közlenen domatesleri ezin.' },
      { order: 3, description: 'Suyu ekleyip kaynatın.' }
    ]
  },
  {
    id: 'r4',
    title: 'Bekleyen Mantı',
    description: 'Onay bekleyen el yapımı mantı tarifi.',
    authorId: 'u1',
    authorName: 'John Doe',
    image: 'https://images.unsplash.com/photo-1624982260232-a7256cb74780?auto=format&fit=crop&q=80&w=800',
    categoryId: '2',
    status: 'pending',
    prepTime: 90,
    likes: 0,
    ingredients: [
      { name: 'Un', amount: '3 su bardağı' },
      { name: 'Kıyma', amount: '250g' }
    ],
    steps: [
      { order: 1, description: 'Hamuru yoğurun.' }
    ]
  }
];