import { Category, Product, AppSettings } from './types';

export const INITIAL_SETTINGS: AppSettings = {
  name: 'WIN CCTV',
  slogan: 'Solusi Keamanan Terpercaya di Bali',
  address: 'Perumahan Uma Pacung E13, Bitera, Gianyar',
  phone: '6281529381949',
  logo: 'https://iili.io/qtIbVpa.png',
  whatsapp: '6281529381949',
};

export const INITIAL_CATEGORIES: Category[] = [
  {
    id: '1',
    name: 'IP Camera',
    description: 'Kamera CCTV berbasis jaringan internet dengan kualitas gambar tinggi.',
    icon: 'Network',
  },
  {
    id: '2',
    name: 'Analog HD',
    description: 'Kamera CCTV analog dengan resolusi HD yang ekonomis.',
    icon: 'Camera',
  },
  {
    id: '3',
    name: 'NVR/DVR',
    description: 'Perekam video digital untuk menyimpan rekaman CCTV.',
    icon: 'HardDrive',
  },
];

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'p1',
    name: 'Hikvision IP Camera 2MP',
    categoryId: '1',
    image: 'https://picsum.photos/seed/cctv1/400/300',
    specs: '2MP Resolution, Night Vision, Weatherproof IP67, PoE Support',
    packageContent: '1x Camera, 1x Manual Book, 1x Screw Set',
  },
  {
    id: 'p2',
    name: 'Dahua Analog 5MP',
    categoryId: '2',
    image: 'https://picsum.photos/seed/cctv2/400/300',
    specs: '5MP Resolution, Full Color Night, Audio Built-in',
    packageContent: '1x Camera, 1x Manual Book',
  },
];
