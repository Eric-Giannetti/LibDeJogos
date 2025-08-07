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
  TextInput,
  Alert,
} from 'react-native';
import { router } from 'expo-router';
import { Plus, Filter, X } from 'lucide-react-native';
import { Game, Category } from '@/types/game';
import { getGames, getCategories } from '@/services/storage';
import { GameCard } from '@/components/GameCard';
import { SearchBar } from '@/components/SearchBar';
import { ToastManager } from '@/components/ToastManager';
import { useToast } from '@/hooks/useToast';

export default function HomeScreen() {
  const [games, setGames] = useState<Game[]>([]);
  const [filteredGames, setFilteredGames] = useState<Game[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const [filterModalVisible, setFilterModalVisible] = useState(false);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [filterMinPlayers, setFilterMinPlayers] = useState<string>('');
  const [filterMaxPlayers, setFilterMaxPlayers] = useState<string>('');
  const [categories, setCategories] = useState<Category[]>([]);
  const { toasts, showToast, removeToast } = useToast();

  // Get unique values for filter options
  const allCategories = [...new Set(games.flatMap(game => game.categories))].sort();

  const loadGames = useCallback(async () => {
    try {
      const [loadedGames, loadedCategories] = await Promise.all([
        getGames(),
        getCategories()
      ]);
      setGames(loadedGames);
      setFilteredGames(loadedGames);
      setCategories(loadedCategories);
    } catch (error) {
      showToast('Error loading games', 'error');
    }
  }, [showToast]);

  useEffect(() => {
    loadGames();
  }, [loadGames]);

  useEffect(() => {
    // Filter games based on search query and selected filters
    let filtered = games;

    // Apply search filter
    if (searchQuery.trim() !== '') {
      filtered = filtered.filter(game =>
        game.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        game.publisher?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        game.categories.some(cat => cat.toLowerCase().includes(searchQuery.toLowerCase()))
      );
    }

    // Apply category filter
    if (selectedCategories.length > 0) {
      filtered = filtered.filter(game =>
        game.categories.some(cat => selectedCategories.includes(cat))
      );
    }

    // Apply min players filter (game must accommodate at least this many players)
    if (filterMinPlayers.trim() !== '') {
      const minPlayers = parseInt(filterMinPlayers);
      if (!isNaN(minPlayers)) {
        filtered = filtered.filter(game => 
          game.minPlayers <= minPlayers && game.maxPlayers >= minPlayers
        );
      }
    }

    // Apply max players filter (game must be playable with at most this many players)
    if (filterMaxPlayers.trim() !== '') {
      const maxPlayers = parseInt(filterMaxPlayers);
      if (!isNaN(maxPlayers)) {
        filtered = filtered.filter(game => game.maxPlayers <= maxPlayers);
      }
    }

    setFilteredGames(filtered);
  }, [searchQuery, games, selectedCategories, filterMinPlayers, filterMaxPlayers]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadGames();
    setRefreshing(false);
  }, [loadGames]);

  const handleGamePress = (game: Game) => {
    router.push({
      pathname: '/game-form',
      params: { gameId: game.id, mode: 'edit' }
    });
  };

  const handleAddGame = () => {
    router.push({
      pathname: '/game-form',
      params: { mode: 'add' }
    });
  };

  const toggleFilter = (value: string, selectedArray: string[], setSelectedArray: (arr: string[]) => void) => {
    if (selectedArray.includes(value)) {
      setSelectedArray(selectedArray.filter(item => item !== value));
    } else {
      setSelectedArray([...selectedArray, value]);
    }
  };

  const clearAllFilters = () => {
    setSelectedCategories([]);
    setFilterMinPlayers('');
    setFilterMaxPlayers('');
  };

  const getActiveFiltersCount = () => {
    let count = selectedCategories.length;
    if (filterMinPlayers.trim() !== '') count++;
    if (filterMaxPlayers.trim() !== '') count++;
    return count;
  };

  const renderFilterModal = () => (
    <Modal
      visible={filterModalVisible}
      animationType="slide"
      presentationStyle="pageSheet"
    >
      <SafeAreaView style={styles.modalContainer}>
        <View style={styles.modalHeader}>
          <Text style={styles.modalTitle}>Filters</Text>
          <TouchableOpacity
            style={styles.closeButton}
            onPress={() => setFilterModalVisible(false)}
          >
            <X size={24} color="#374151" />
          </TouchableOpacity>
        </View>
        
        <ScrollView style={styles.modalContent}>
          {/* Categories Section */}
          {categories.length > 0 && (
            <View style={styles.filterSection}>
              <Text style={styles.filterSectionTitle}>Categories</Text>
              <ScrollView 
                horizontal 
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.categoriesScrollContent}
              >
                {categories.map((category) => {
                  const isSelected = selectedCategories.includes(category.name);
                  return (
                    <TouchableOpacity
                      key={category.id}
                      style={[
                        styles.categoryTag,
                        isSelected && { backgroundColor: category.color }
                      ]}
                      onPress={() => toggleFilter(category.name, selectedCategories, setSelectedCategories)}
                      activeOpacity={0.7}
                    >
                      <Text style={[
                        styles.categoryText,
                        isSelected && styles.selectedCategoryText
                      ]}>
                        {category.name}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            </View>
          )}

          {/* Players Section */}
          <View style={styles.filterSection}>
            <Text style={styles.filterSectionTitle}>Number of Players</Text>
            <Text style={styles.filterDescription}>Filter games that can be played with a specific number of players</Text>
            
            <View style={styles.playersContainer}>
              <View style={styles.playerInputContainer}>
                <Text style={styles.playerInputLabel}>Exactly (min players)</Text>
                <TextInput
                  style={styles.playerInput}
                  value={filterMinPlayers}
                  onChangeText={setFilterMinPlayers}
                  placeholder="e.g. 3"
                  keyboardType="numeric"
                  placeholderTextColor="#9CA3AF"
                />
                <Text style={styles.inputHelp}>Games that support exactly this many players</Text>
              </View>
              
              <View style={styles.playerInputContainer}>
                <Text style={styles.playerInputLabel}>At most (max players)</Text>
                <TextInput
                  style={styles.playerInput}
                  value={filterMaxPlayers}
                  onChangeText={setFilterMaxPlayers}
                  placeholder="e.g. 4"
                  keyboardType="numeric"
                  placeholderTextColor="#9CA3AF"
                />
                <Text style={styles.inputHelp}>Games playable with at most this many players</Text>
              </View>
            </View>
          </View>
        </ScrollView>
        
        <View style={styles.modalFooter}>
          <TouchableOpacity
            style={styles.clearButton}
            onPress={clearAllFilters}
          >
            <Text style={styles.clearButtonText}>Clear All</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.applyButton}
            onPress={() => setFilterModalVisible(false)}
          >
            <Text style={styles.applyButtonText}>Apply Filters</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </Modal>
  );

  const renderGame = ({ item }: { item: Game }) => (
    <GameCard 
      game={item} 
      onPress={() => handleGamePress(item)}
    />
  );

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Text style={styles.emptyTitle}>No games yet</Text>
      <Text style={styles.emptySubtitle}>Start building your collection by adding your first game</Text>
      <TouchableOpacity style={styles.addFirstGameButton} onPress={handleAddGame}>
        <Plus size={20} color="#FFFFFF" />
        <Text style={styles.addFirstGameText}>Add First Game</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.searchContainer}>
        <SearchBar value={searchQuery} onChangeText={setSearchQuery} />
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

      {/* Games count display */}
      <View style={styles.countContainer}>
        <Text style={styles.countText}>
          {filteredGames.length} {filteredGames.length === 1 ? 'jogo' : 'jogos'} encontrado{filteredGames.length === 1 ? '' : 's'}
        </Text>
      </View>

      <FlatList
        data={filteredGames}
        renderItem={renderGame}
        keyExtractor={(item) => item.id}
        contentContainerStyle={[
          styles.listContainer,
          filteredGames.length === 0 && styles.emptyListContainer
        ]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={renderEmptyState}
      />

      {/* Floating Action Button */}
      <TouchableOpacity style={styles.fab} onPress={handleAddGame}>
        <Plus size={24} color="#FFFFFF" />
      </TouchableOpacity>

      {renderFilterModal()}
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
  filterOptionSelected: {
    backgroundColor: '#3B82F6',
    borderColor: '#3B82F6',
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
  playersContainer: {
    flexDirection: 'row',
    gap: 16,
  },
  playerInputContainer: {
    flex: 1,
  },
  playerInputLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#374151',
    marginBottom: 8,
  },
  playerInput: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: '#111827',
  },
  categoriesScrollContent: {
    paddingRight: 16,
    gap: 8,
  },
  categoryTag: {
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  categoryText: {
    fontSize: 14,
    color: '#374151',
    fontWeight: '500',
  },
  selectedCategoryText: {
    color: '#FFFFFF',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 16,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#111827',
  },
  addButton: {
    backgroundColor: '#3B82F6',
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#3B82F6',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  listContainer: {
    paddingVertical: 8,
    paddingBottom: 100, // Add padding to avoid fab overlap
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
  addFirstGameButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#3B82F6',
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderRadius: 12,
    gap: 8,
  },
  addFirstGameText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  filterDescription: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 12,
    lineHeight: 20,
  },
  inputHelp: {
    fontSize: 12,
    color: '#9CA3AF',
    marginTop: 4,
    fontStyle: 'italic',
  },
});