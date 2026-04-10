export interface Category {
  id: string;
  name: string;
  description: string;
  icon: string;
}

export interface Product {
  id: string;
  name: string;
  categoryId: string;
  image: string;
  specs: string;
  packageContent: string;
}

export interface ServiceRequest {
  id: string;
  name: string;
  address: string;
  whatsapp: string;
  type: 'Maintenance' | 'Jasa Instalasi';
  description: string;
  status: 'Pending' | 'Scheduled' | 'Completed';
  date: string;
  scheduledDate?: string;
}

export interface Testimonial {
  id: string;
  name: string;
  company: string;
  rating: number;
  comment: string;
  date: string;
}

export interface AppSettings {
  name: string;
  slogan: string;
  address: string;
  phone: string;
  logo: string;
  whatsapp: string;
}
