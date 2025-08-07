import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity, 
  Alert,
  SafeAreaView,
  TextInput,
  Modal
} from 'react-native';
import { Plus, CreditCard as Edit, Trash2, X, Check } from 'lucide-react-native';
import { Publisher, Category } from '@/types/game';
import { 
  getPublishers, 
  getCategories,
  savePublisher,
  saveCategory,
  deletePublisher,
  deleteCategory
} from '@/services/storage';
import { ToastManager } from '@/components/ToastManager';
import { useToast } from '@/hooks/useToast';

type ManagementSection = 'publishers' | 'categories';

export default function SettingsScreen() {
  const [publishers, setPublishers] = useState<Publisher[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);
  const [currentSection, setCurrentSection] = useState<ManagementSection>('publishers');
  const [inputValue, setInputValue] = useState('');
  const [selectedColor, setSelectedColor] = useState('#3B82F6');
  const { toasts, showToast, removeToast } = useToast();

  const colorOptions = [
    '#3B82F6', '#10B981', '#F97316', '#8B5CF6', 
    '#EF4444', '#14B8A6', '#6B7280', '#F59E0B'
  ];

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [loadedPublishers, loadedCategories] = await Promise.all([
        getPublishers(),
        getCategories()
      ]);
      setPublishers(loadedPublishers);
      setCategories(loadedCategories);
    } catch (error) {
      showToast('Error loading data', 'error');
    }
  };

  const openAddModal = (section: ManagementSection) => {
    setCurrentSection(section);
    setEditingItem(null);
    setInputValue('');
    setSelectedColor('#3B82F6');
    setModalVisible(true);
  };

  const openEditModal = (item: any, section: ManagementSection) => {
    setCurrentSection(section);
    setEditingItem(item);
    setInputValue(item.name);
    if (item.color) setSelectedColor(item.color);
    setModalVisible(true);
  };

  const handleSave = async () => {
    if (!inputValue.trim()) {
      showToast('Name is required', 'error');
      return;
    }

    try {
      const id = editingItem?.id || Math.random().toString(36).substr(2, 9);
      
      if (currentSection === 'publishers') {
        const publisher: Publisher = { id, name: inputValue.trim() };
        await savePublisher(publisher);
        const updated = await getPublishers();
        setPublishers(updated);
      } else if (currentSection === 'categories') {
        const category: Category = { id, name: inputValue.trim(), color: selectedColor };
        await saveCategory(category);
        const updated = await getCategories();
        setCategories(updated);
      }

      setModalVisible(false);
      showToast(editingItem ? 'Item updated' : 'Item added', 'success');
    } catch (error) {
      showToast('Error saving item', 'error');
    }
  };

  const handleDelete = (item: any, section: ManagementSection) => {
    Alert.alert(
      'Delete Item',
      `Are you sure you want to delete "${item.name}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete', 
          style: 'destructive',
          onPress: async () => {
            try {
              if (section === 'publishers') {
                await deletePublisher(item.id);
                const updated = await getPublishers();
                setPublishers(updated);
              } else if (section === 'categories') {
                await deleteCategory(item.id);
                const updated = await getCategories();
                setCategories(updated);
              }
              showToast('Item deleted', 'success');
            } catch (error) {
              showToast('Error deleting item', 'error');
            }
          }
        },
      ]
    );
  };

  const renderSection = (title: string, data: any[], section: ManagementSection) => (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>{title}</Text>
        <TouchableOpacity 
          style={styles.addButton} 
          onPress={() => openAddModal(section)}
        >
          <Plus size={20} color="#3B82F6" />
        </TouchableOpacity>
      </View>
      
      {data.length === 0 ? (
        <View style={styles.emptySection}>
          <Text style={styles.emptyText}>No {title.toLowerCase()} added yet</Text>
        </View>
      ) : (
        data.map((item) => (
          <View key={item.id} style={styles.listItem}>
            {section === 'categories' && (
              <View style={[styles.colorIndicator, { backgroundColor: item.color }]} />
            )}
            <Text style={styles.itemName}>{item.name}</Text>
            <View style={styles.itemActions}>
              <TouchableOpacity 
                style={styles.actionButton}
                onPress={() => openEditModal(item, section)}
              >
                <Edit size={18} color="#6B7280" />
              </TouchableOpacity>
              <TouchableOpacity 
                style={styles.actionButton}
                onPress={() => handleDelete(item, section)}
              >
                <Trash2 size={18} color="#EF4444" />
              </TouchableOpacity>
            </View>
          </View>
        ))
      )}
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Settings</Text>
        <Text style={styles.subtitle}>Manage your publishers and categories</Text>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {renderSection('Publishers', publishers, 'publishers')}
        {renderSection('Categories', categories, 'categories')}
      </ScrollView>

      <Modal visible={modalVisible} animationType="slide" presentationStyle="pageSheet">
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setModalVisible(false)}>
              <X size={24} color="#6B7280" />
            </TouchableOpacity>
            <Text style={styles.modalTitle}>
              {editingItem ? 'Edit' : 'Add'} {currentSection.slice(0, -1)}
            </Text>
            <TouchableOpacity onPress={handleSave}>
              <Check size={24} color="#3B82F6" />
            </TouchableOpacity>
          </View>

          <View style={styles.modalContent}>
            <Text style={styles.inputLabel}>Name</Text>
            <TextInput
              style={styles.textInput}
              value={inputValue}
              onChangeText={setInputValue}
              placeholder={`Enter ${currentSection.slice(0, -1)} name`}
              autoFocus
            />

            {currentSection === 'categories' && (
              <View style={styles.colorSection}>
                <Text style={styles.inputLabel}>Color</Text>
                <View style={styles.colorGrid}>
                  {colorOptions.map((color) => (
                    <TouchableOpacity
                      key={color}
                      style={[
                        styles.colorOption,
                        { backgroundColor: color },
                        selectedColor === color && styles.selectedColor
                      ]}
                      onPress={() => setSelectedColor(color)}
                    />
                  ))}
                </View>
              </View>
            )}
          </View>
        </SafeAreaView>
      </Modal>

      <ToastManager toasts={toasts} onRemoveToast={removeToast} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  header: {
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
  subtitle: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 4,
  },
  content: {
    flex: 1,
    padding: 16,
  },
  section: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#111827',
  },
  addButton: {
    backgroundColor: '#F3F4F6',
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptySection: {
    paddingVertical: 24,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 14,
    color: '#9CA3AF',
    fontStyle: 'italic',
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  colorIndicator: {
    width: 16,
    height: 16,
    borderRadius: 8,
    marginRight: 12,
  },
  itemName: {
    flex: 1,
    fontSize: 16,
    color: '#374151',
    fontWeight: '500',
  },
  itemActions: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    padding: 8,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
  },
  modalContent: {
    padding: 16,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  textInput: {
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: '#111827',
  },
  colorSection: {
    marginTop: 24,
  },
  colorGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  colorOption: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  selectedColor: {
    borderColor: '#111827',
  },
});