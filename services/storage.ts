import AsyncStorage from '@react-native-async-storage/async-storage';
import { Game, Publisher, Category, WishlistItem } from '@/types/game';

const STORAGE_KEYS = {
  GAMES: 'games',
  PUBLISHERS: 'publishers',
  CATEGORIES: 'categories',
  WISHLIST: 'wishlist',
};

// Games
export const getGames = async (): Promise<Game[]> => {
  try {
    const games = await AsyncStorage.getItem(STORAGE_KEYS.GAMES);
    return games ? JSON.parse(games) : [];
  } catch (error) {
    console.error('Error getting games:', error);
    return [];
  }
};

export const saveGame = async (game: Game): Promise<void> => {
  try {
    const games = await getGames();
    const existingIndex = games.findIndex(g => g.id === game.id);
    
    if (existingIndex >= 0) {
      games[existingIndex] = { ...game, updatedAt: new Date().toISOString() };
    } else {
      games.push(game);
    }
    
    await AsyncStorage.setItem(STORAGE_KEYS.GAMES, JSON.stringify(games));
  } catch (error) {
    console.error('Error saving game:', error);
    throw error;
  }
};

export const deleteGame = async (gameId: string): Promise<void> => {
  try {
    const games = await getGames();
    const filteredGames = games.filter(g => g.id !== gameId);
    await AsyncStorage.setItem(STORAGE_KEYS.GAMES, JSON.stringify(filteredGames));
  } catch (error) {
    console.error('Error deleting game:', error);
    throw error;
  }
};

// Publishers
export const getPublishers = async (): Promise<Publisher[]> => {
  try {
    const publishers = await AsyncStorage.getItem(STORAGE_KEYS.PUBLISHERS);
    return publishers ? JSON.parse(publishers) : getDefaultPublishers();
  } catch (error) {
    console.error('Error getting publishers:', error);
    return getDefaultPublishers();
  }
};

export const savePublisher = async (publisher: Publisher): Promise<void> => {
  try {
    const publishers = await getPublishers();
    const existingIndex = publishers.findIndex(p => p.id === publisher.id);
    
    if (existingIndex >= 0) {
      publishers[existingIndex] = publisher;
    } else {
      publishers.push(publisher);
    }
    
    await AsyncStorage.setItem(STORAGE_KEYS.PUBLISHERS, JSON.stringify(publishers));
  } catch (error) {
    console.error('Error saving publisher:', error);
    throw error;
  }
};

export const deletePublisher = async (publisherId: string): Promise<void> => {
  try {
    const publishers = await getPublishers();
    const filteredPublishers = publishers.filter(p => p.id !== publisherId);
    await AsyncStorage.setItem(STORAGE_KEYS.PUBLISHERS, JSON.stringify(filteredPublishers));
  } catch (error) {
    console.error('Error deleting publisher:', error);
    throw error;
  }
};

// Categories
export const getCategories = async (): Promise<Category[]> => {
  try {
    const categories = await AsyncStorage.getItem(STORAGE_KEYS.CATEGORIES);
    return categories ? JSON.parse(categories) : getDefaultCategories();
  } catch (error) {
    console.error('Error getting categories:', error);
    return getDefaultCategories();
  }
};

export const saveCategory = async (category: Category): Promise<void> => {
  try {
    const categories = await getCategories();
    const existingIndex = categories.findIndex(c => c.id === category.id);
    
    if (existingIndex >= 0) {
      categories[existingIndex] = category;
    } else {
      categories.push(category);
    }
    
    await AsyncStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(categories));
  } catch (error) {
    console.error('Error saving category:', error);
    throw error;
  }
};

export const deleteCategory = async (categoryId: string): Promise<void> => {
  try {
    const categories = await getCategories();
    const filteredCategories = categories.filter(c => c.id !== categoryId);
    await AsyncStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(filteredCategories));
  } catch (error) {
    console.error('Error deleting category:', error);
    throw error;
  }
};

// Default data
const getDefaultPublishers = (): Publisher[] => [
  { id: '1', name: 'Paper Games' },
  { id: '2', name: 'Devir' },
  { id: '3', name: 'Grok Games' },
  { id: '4', name: 'Galápagos' },
  { id: '5', name: 'Jogatina' },
  { id: '6', name: 'Buró' },
  { id: '7', name: 'Outros' }
];

const getDefaultCategories = (): Category[] => [
  { id: '1', name: 'Estratégia', color: '#3B82F6' },
  { id: '2', name: 'Party Game', color: '#F97316' },
  { id: '3', name: 'Dedução / Intuição', color: '#8B5CF6' },
  { id: '4', name: 'Sorte / Aleatoriedade', color: '#EF4444' },
  { id: '5', name: 'Conhecimento', color: '#059669' },
  { id: '6', name: 'Cooperativo', color: '#10B981' },
  { id: '7', name: 'Competitivo', color: '#DC2626' },
  { id: '8', name: 'Traição', color: '#7C2D12' },
  { id: '9', name: 'Ocultação de Papéis', color: '#4C1D95' },
  { id: '10', name: 'Puzzle / Lógico', color: '#1E40AF' },
  { id: '11', name: 'Narrativo', color: '#BE123C' },
  { id: '12', name: 'Aventura / Exploração', color: '#047857' },
  { id: '13', name: 'Construção', color: '#CA8A04' },
  { id: '14', name: 'Criatividade', color: '#C026D3' },
  { id: '15', name: 'Família', color: '#16A34A' },
];

// Wishlist
export const getWishlistItems = async (): Promise<WishlistItem[]> => {
  try {
    const wishlist = await AsyncStorage.getItem(STORAGE_KEYS.WISHLIST);
    return wishlist ? JSON.parse(wishlist) : [];
  } catch (error) {
    console.error('Error getting wishlist items:', error);
    return [];
  }
};

export const saveWishlistItem = async (item: WishlistItem): Promise<void> => {
  try {
    const wishlist = await getWishlistItems();
    const existingIndex = wishlist.findIndex(w => w.id === item.id);
    
    if (existingIndex >= 0) {
      wishlist[existingIndex] = { ...item, updatedAt: new Date().toISOString() };
    } else {
      wishlist.push(item);
    }
    
    await AsyncStorage.setItem(STORAGE_KEYS.WISHLIST, JSON.stringify(wishlist));
  } catch (error) {
    console.error('Error saving wishlist item:', error);
    throw error;
  }
};

export const deleteWishlistItem = async (itemId: string): Promise<void> => {
  try {
    const wishlist = await getWishlistItems();
    const filteredWishlist = wishlist.filter(w => w.id !== itemId);
    await AsyncStorage.setItem(STORAGE_KEYS.WISHLIST, JSON.stringify(filteredWishlist));
  } catch (error) {
    console.error('Error deleting wishlist item:', error);
    throw error;
  }
};