export interface Game {
  id: string;
  name: string;
  minPlayers: number;
  maxPlayers: number;
  imageUri?: string;
  publisher?: string;
  categories: string[];
  price?: string;
  acquisitionDate?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Publisher {
  id: string;
  name: string;
}

export interface Category {
  id: string;
  name: string;
  color: string;
}

export interface GameFormData {
  name: string;
  minPlayers: string;
  maxPlayers: string;
  imageUri?: string;
  publisher: string;
  categories: string[];
  price: string;
  acquisitionDate: string;
}

export interface WishlistItem {
  id: string;
  name: string;
  price: string;
  amazonLink: string;
  priority: 'low' | 'medium' | 'high';
  createdAt: string;
  updatedAt: string;
}

export interface WishlistFormData {
  name: string;
  price: string;
  amazonLink: string;
  priority: 'low' | 'medium' | 'high';
}