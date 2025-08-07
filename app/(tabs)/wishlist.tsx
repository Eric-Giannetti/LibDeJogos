import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  SafeAreaView,
  RefreshControl,
  Modal,
  ScrollView,
  Alert,
  TextInput,
} from 'react-native';
import { Plus, Filter, X, Star, AlertCircle, ShoppingCart } from 'lucide-react-native';
import { WishlistItem, WishlistFormData, Game } from '@/types/game';
import { getWishlistItems, saveWishlistItem, deleteWishlistItem, saveGame, getGames } from '@/services/storage';
import { WishlistCard } from '@/components/WishlistCard';
import { SearchBar } from '@/components/SearchBar';
import { ToastManager } from '@/components/ToastManager';
import { useToast } from '@/hooks/useToast';

export default function WishlistScreen() {
  const [wishlistItems, setWishlistItems] = useState<WishlistItem[]>([]);
  const [filteredItems, setFilteredItems] = useState<WishlistItem[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const [filterModalVisible, setFilterModalVisible] = useState(false);
  const [addModalVisible, setAddModalVisible] = useState(false);
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [selectedPriorities, setSelectedPriorities] = useState<string[]>([]);
  const [currentItem, setCurrentItem] = useState<WishlistItem | null>(null);
  const { toasts, showToast, removeToast } = useToast();

  // Form state
  const [formData, setFormData] = useState<WishlistFormData>({
    name: '',
    price: '',
    amazonLink: '',
    priority: 'medium',
  });

  const loadWishlistItems = useCallback(async () => {
    try {
      const items = await getWishlistItems();
      // Sort by priority (high -> medium -> low) and then by creation date (newest first)
      const sortedItems = items.sort((a, b) => {
        const priorityOrder = { high: 3, medium: 2, low: 1 };
        const priorityDiff = priorityOrder[b.priority] - priorityOrder[a.priority];
        if (priorityDiff !== 0) return priorityDiff;
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      });
      setWishlistItems(sortedItems);
      setFilteredItems(sortedItems);
    } catch (error) {
      showToast('Erro ao carregar lista de desejos', 'error');
    }
  }, [showToast]);

  useEffect(() => {
    loadWishlistItems();
  }, [loadWishlistItems]);

  useEffect(() => {
    // Filter items based on search query and selected priorities
    let filtered = wishlistItems;

    // Apply search filter
    if (searchQuery.trim() !== '') {
      filtered = filtered.filter(item =>
        item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.price.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Apply priority filter
    if (selectedPriorities.length > 0) {
      filtered = filtered.filter(item =>
        selectedPriorities.includes(item.priority)
      );
    }

    setFilteredItems(filtered);
  }, [searchQuery, wishlistItems, selectedPriorities]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadWishlistItems();
    setRefreshing(false);
  }, [loadWishlistItems]);

  const resetForm = () => {
    setFormData({
      name: '',
      price: '',
      amazonLink: '',
      priority: 'medium',
    });
    setCurrentItem(null);
  };

  const handleAddItem = () => {
    resetForm();
    setAddModalVisible(true);
  };

  const handleEditItem = (item: WishlistItem) => {
    setCurrentItem(item);
    setFormData({
      name: item.name,
      price: item.price,
      amazonLink: item.amazonLink,
      priority: item.priority,
    });
    setEditModalVisible(true);
  };

  const handleDeleteItem = async (item: WishlistItem) => {
    try {
      await deleteWishlistItem(item.id);
      await loadWishlistItems();
      showToast('Item removido da lista de desejos', 'success');
    } catch (error) {
      showToast('Erro ao remover item', 'error');
    }
  };

  const handleAddToCollection = async (item: WishlistItem) => {
    try {
      // Check if game already exists in collection
      const existingGames = await getGames();
      const isAlreadyInCollection = existingGames.some(game => 
        game.name.toLowerCase() === item.name.toLowerCase()
      );

      if (isAlreadyInCollection) {
        showToast('Jogo já está na sua coleção', 'error');
        return;
      }

      const now = new Date().toISOString();
      const newGame: Game = {
        id: Date.now().toString(),
        name: item.name,
        minPlayers: 1, // Default values - user can edit later
        maxPlayers: 4,
        publisher: 'Não informado',
        categories: [],
        price: item.price,
        acquisitionDate: now.split('T')[0], // YYYY-MM-DD format
        createdAt: now,
        updatedAt: now,
      };

      await saveGame(newGame);
      
      // Ask if user wants to remove from wishlist
      Alert.alert(
        'Jogo Adicionado!',
        `"${item.name}" foi adicionado à sua coleção. Deseja remover da lista de desejos?`,
        [
          { text: 'Manter na Lista', style: 'cancel' },
          { 
            text: 'Remover da Lista', 
            style: 'destructive', 
            onPress: async () => {
              await deleteWishlistItem(item.id);
              await loadWishlistItems();
            }
          },
        ]
      );

      showToast('Jogo adicionado à coleção!', 'success');
    } catch (error) {
      showToast('Erro ao adicionar à coleção', 'error');
    }
  };

  const validateForm = (): boolean => {
    if (!formData.name.trim()) {
      showToast('Nome do jogo é obrigatório', 'error');
      return false;
    }
    // Price and Amazon link are now optional
    return true;
  };

  const handleSaveItem = async () => {
    if (!validateForm()) return;

    try {
      const now = new Date().toISOString();
      const item: WishlistItem = {
        id: currentItem?.id || Date.now().toString(),
        name: formData.name.trim(),
        price: formData.price.trim() || 'Preço não informado',
        amazonLink: formData.amazonLink.trim() || '',
        priority: formData.priority,
        createdAt: currentItem?.createdAt || now,
        updatedAt: now,
      };

      await saveWishlistItem(item);
      await loadWishlistItems();
      
      const message = currentItem ? 'Item atualizado com sucesso' : 'Item adicionado à lista de desejos';
      showToast(message, 'success');
      
      setAddModalVisible(false);
      setEditModalVisible(false);
      resetForm();
    } catch (error) {
      showToast('Erro ao salvar item', 'error');
    }
  };

  const togglePriorityFilter = (priority: string) => {
    if (selectedPriorities.includes(priority)) {
      setSelectedPriorities(selectedPriorities.filter(p => p !== priority));
    } else {
      setSelectedPriorities([...selectedPriorities, priority]);
    }
  };

  const clearAllFilters = () => {
    setSelectedPriorities([]);
  };

  const getActiveFiltersCount = () => {
    return selectedPriorities.length;
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return '#EF4444';
      case 'medium': return '#F59E0B';
      case 'low': return '#10B981';
      default: return '#6B7280';
    }
  };

  const getPriorityIcon = (priority: string) => {
    switch (priority) {
      case 'high': return AlertCircle;
      case 'medium': return Star;
      case 'low': return ShoppingCart;
      default: return ShoppingCart;
    }
  };

  const getPriorityText = (priority: string) => {
    switch (priority) {
      case 'high': return 'Alta';
      case 'medium': return 'Média';
      case 'low': return 'Baixa';
      default: return 'Indefinida';
    }
  };

  const renderFilterModal = () => (
    <Modal
      visible={filterModalVisible}
      animationType="slide"
      presentationStyle="pageSheet"
    >
      <SafeAreaView style={styles.modalContainer}>
        <View style={styles.modalHeader}>
          <Text style={styles.modalTitle}>Filtros</Text>
          <TouchableOpacity
            style={styles.closeButton}
            onPress={() => setFilterModalVisible(false)}
          >
            <X size={24} color="#374151" />
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.modalContent}>
          <View style={styles.filterSection}>
            <Text style={styles.filterSectionTitle}>Prioridade</Text>
            {['high', 'medium', 'low'].map((priority) => {
              const Icon = getPriorityIcon(priority);
              const isSelected = selectedPriorities.includes(priority);
              return (
                <TouchableOpacity
                  key={priority}
                  style={[
                    styles.filterOption,
                    isSelected && { backgroundColor: getPriorityColor(priority), borderColor: getPriorityColor(priority) }
                  ]}
                  onPress={() => togglePriorityFilter(priority)}
                  activeOpacity={0.7}
                >
                  <View style={styles.filterOptionContent}>
                    <Icon size={20} color={isSelected ? "#FFFFFF" : getPriorityColor(priority)} />
                    <Text style={[
                      styles.filterOptionText,
                      isSelected && styles.filterOptionTextSelected
                    ]}>
                      {getPriorityText(priority)}
                    </Text>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        </ScrollView>

        <View style={styles.modalFooter}>
          <TouchableOpacity style={styles.clearButton} onPress={clearAllFilters}>
            <Text style={styles.clearButtonText}>Limpar Filtros</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.applyButton}
            onPress={() => setFilterModalVisible(false)}
          >
            <Text style={styles.applyButtonText}>Aplicar Filtros</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </Modal>
  );

  const renderFormModal = (visible: boolean, onClose: () => void, title: string) => (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
    >
      <SafeAreaView style={styles.modalContainer}>
        <View style={styles.modalHeader}>
          <Text style={styles.modalTitle}>{title}</Text>
          <TouchableOpacity style={styles.closeButton} onPress={onClose}>
            <X size={24} color="#374151" />
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.modalContent}>
          <View style={styles.formSection}>
            <Text style={styles.formLabel}>Nome do Jogo *</Text>
            <TextInput
              style={styles.formInput}
              value={formData.name}
              onChangeText={(text) => setFormData({ ...formData, name: text })}
              placeholder="Ex: Azul, Wingspan, Ticket to Ride..."
              placeholderTextColor="#9CA3AF"
            />
          </View>

          <View style={styles.formSection}>
            <Text style={styles.formLabel}>Preço (opcional)</Text>
            <TextInput
              style={styles.formInput}
              value={formData.price}
              onChangeText={(text) => setFormData({ ...formData, price: text })}
              placeholder="Ex: R$ 89,90, $29.99, €35.00..."
              placeholderTextColor="#9CA3AF"
            />
          </View>

          <View style={styles.formSection}>
            <Text style={styles.formLabel}>Link da Amazon (opcional)</Text>
            <TextInput
              style={styles.formInput}
              value={formData.amazonLink}
              onChangeText={(text) => setFormData({ ...formData, amazonLink: text })}
              placeholder="https://amazon.com/..."
              placeholderTextColor="#9CA3AF"
              autoCapitalize="none"
              keyboardType="url"
            />
          </View>

          <View style={styles.formSection}>
            <Text style={styles.formLabel}>Prioridade *</Text>
            <View style={styles.priorityButtons}>
              {['high', 'medium', 'low'].map((priority) => {
                const Icon = getPriorityIcon(priority);
                const isSelected = formData.priority === priority;
                return (
                  <TouchableOpacity
                    key={priority}
                    style={[
                      styles.priorityButton,
                      isSelected && { backgroundColor: getPriorityColor(priority), borderColor: getPriorityColor(priority) }
                    ]}
                    onPress={() => setFormData({ ...formData, priority: priority as 'high' | 'medium' | 'low' })}
                    activeOpacity={0.7}
                  >
                    <Icon size={18} color={isSelected ? "#FFFFFF" : getPriorityColor(priority)} />
                    <Text style={[
                      styles.priorityButtonText,
                      isSelected && { color: "#FFFFFF" }
                    ]}>
                      {getPriorityText(priority)}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        </ScrollView>

        <View style={styles.modalFooter}>
          <TouchableOpacity style={styles.cancelButton} onPress={onClose}>
            <Text style={styles.cancelButtonText}>Cancelar</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.saveButton} onPress={handleSaveItem}>
            <Text style={styles.saveButtonText}>Salvar</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </Modal>
  );

  const renderWishlistItem = ({ item }: { item: WishlistItem }) => (
    <WishlistCard
      item={item}
      onPress={handleEditItem}
      onDelete={handleDeleteItem}
      onAddToCollection={handleAddToCollection}
    />
  );

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Text style={styles.emptyTitle}>Lista de desejos vazia</Text>
      <Text style={styles.emptySubtitle}>
        Adicione jogos que deseja comprar e mantenha-os organizados por prioridade
      </Text>
      <TouchableOpacity style={styles.addFirstItemButton} onPress={handleAddItem}>
        <Plus size={20} color="#FFFFFF" />
        <Text style={styles.addFirstItemText}>Adicionar Primeiro Item</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.searchContainer}>
        <SearchBar 
          value={searchQuery} 
          onChangeText={setSearchQuery}
          placeholder="Buscar na lista de desejos..."
        />
        <TouchableOpacity
          style={[styles.filterButton, getActiveFiltersCount() > 0 && styles.filterButtonActive]}
          onPress={() => setFilterModalVisible(true)}
        >
          <Filter size={20} color={getActiveFiltersCount() > 0 ? "#FFFFFF" : "#6B7280"} />
          {getActiveFiltersCount() > 0 && (
            <View style={styles.filterBadge}>
              <Text style={styles.filterBadgeText}>{getActiveFiltersCount()}</Text>
            </View>
          )}
        </TouchableOpacity>
      </View>

      {/* Items count display */}
      <View style={styles.countContainer}>
        <Text style={styles.countText}>
          {filteredItems.length} {filteredItems.length === 1 ? 'item' : 'itens'} na lista de desejos
        </Text>
      </View>

      <FlatList
        data={filteredItems}
        renderItem={renderWishlistItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={[
          styles.listContainer,
          filteredItems.length === 0 && styles.emptyListContainer
        ]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={renderEmptyState}
      />

      {/* Floating Action Button */}
      <TouchableOpacity style={styles.fab} onPress={handleAddItem}>
        <Plus size={24} color="#FFFFFF" />
      </TouchableOpacity>

      {renderFilterModal()}
      {renderFormModal(addModalVisible, () => setAddModalVisible(false), 'Adicionar à Lista')}
      {renderFormModal(editModalVisible, () => setEditModalVisible(false), 'Editar Item')}
      <ToastManager toasts={toasts} onRemoveToast={removeToast} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 40,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
    gap: 8,
  },
  filterButton: {
    padding: 8,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    backgroundColor: '#FFFFFF',
    position: 'relative',
    minWidth: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterButtonActive: {
    backgroundColor: '#3B82F6',
    borderColor: '#3B82F6',
  },
  filterBadge: {
    position: 'absolute',
    top: -6,
    right: -6,
    backgroundColor: '#EF4444',
    width: 18,
    height: 18,
    borderRadius: 9,
    justifyContent: 'center',
    alignItems: 'center',
  },
  filterBadgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '600',
  },
  countContainer: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  countText: {
    fontSize: 14,
    color: '#6B7280',
    fontWeight: '500',
  },
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#3B82F6',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#3B82F6',
    shadowOffset: {
      width: 0,
      height: 8,
    },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 16,
  },
  listContainer: {
    paddingVertical: 8,
    paddingBottom: 100,
  },
  emptyListContainer: {
    flex: 1,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  emptyTitle: {
    fontSize: 24,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 32,
  },
  addFirstItemButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#3B82F6',
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderRadius: 12,
    gap: 8,
  },
  addFirstItemText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 16,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#111827',
  },
  closeButton: {
    padding: 8,
  },
  modalContent: {
    flex: 1,
    paddingHorizontal: 16,
  },
  filterSection: {
    marginVertical: 16,
  },
  filterSectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 12,
  },
  filterOption: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    backgroundColor: '#FFFFFF',
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  filterOptionContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  filterOptionText: {
    fontSize: 16,
    color: '#374151',
  },
  filterOptionTextSelected: {
    color: '#FFFFFF',
    fontWeight: '500',
  },
  modalFooter: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 16,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    gap: 12,
  },
  clearButton: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
  },
  clearButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6B7280',
  },
  applyButton: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 12,
    backgroundColor: '#3B82F6',
    alignItems: 'center',
  },
  applyButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  formSection: {
    marginVertical: 12,
  },
  formLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  formInput: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: '#111827',
  },
  priorityButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  priorityButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    gap: 8,
  },
  priorityButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#374151',
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6B7280',
  },
  saveButton: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 12,
    backgroundColor: '#3B82F6',
    alignItems: 'center',
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});
