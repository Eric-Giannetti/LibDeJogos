import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TextInput, 
  TouchableOpacity,
  SafeAreaView,
  Alert,
  Platform
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { router, useLocalSearchParams } from 'expo-router';
import { ArrowLeft, Check, Trash2 } from 'lucide-react-native';
import { Game, GameFormData, Publisher } from '@/types/game';
import { getGames, saveGame, deleteGame, getPublishers } from '@/services/storage';
import { ImagePicker } from '@/components/ImagePicker';
import { CategoryPicker } from '@/components/CategoryPicker';
import { Picker } from '@/components/Picker';
import { ToastManager } from '@/components/ToastManager';
import { useToast } from '@/hooks/useToast';

export default function GameFormScreen() {
  const params = useLocalSearchParams<{ gameId?: string; mode: 'add' | 'edit' }>();
  const { toasts, showToast, removeToast } = useToast();
  
  const [formData, setFormData] = useState<GameFormData>({
    name: '',
    minPlayers: '',
    maxPlayers: '',
    imageUri: undefined,
    publisher: '',
    categories: [],
    price: '',
    acquisitionDate: '',
  });

  const [selectedPublisherId, setSelectedPublisherId] = useState<string | undefined>();
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());

  const [publishers, setPublishers] = useState<Publisher[]>([]);
  const [errors, setErrors] = useState<Partial<GameFormData>>({});

  useEffect(() => {
    loadMetadata().then(() => {
      loadFormData();
    });
  }, []);

  const loadFormData = async () => {
    if (params.mode === 'edit' && params.gameId) {
      try {
        const games = await getGames();
        const game = games.find(g => g.id === params.gameId);
        if (game) {
          setFormData({
            name: game.name,
            minPlayers: game.minPlayers.toString(),
            maxPlayers: game.maxPlayers.toString(),
            imageUri: game.imageUri,
            publisher: game.publisher || '',
            categories: game.categories,
            price: game.price || '',
            acquisitionDate: game.acquisitionDate || '',
          });

          // Set the selected date if it exists
          if (game.acquisitionDate) {
            setSelectedDate(new Date(game.acquisitionDate));
          }

          // Find publisher ID by name
          const publisher = publishers.find(p => p.name === game.publisher);
          
          setSelectedPublisherId(publisher?.id);
        }
      } catch (error) {
        showToast('Error loading game data', 'error');
      }
    }
  };

  const loadMetadata = async () => {
    try {
      const loadedPublishers = await getPublishers();
      setPublishers(loadedPublishers);
    } catch (error) {
      showToast('Error loading metadata', 'error');
    }
  };

  const validateForm = (): boolean => {
    const newErrors: Partial<GameFormData> = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Game name is required';
    }

    const minPlayers = parseInt(formData.minPlayers);
    const maxPlayers = parseInt(formData.maxPlayers);

    if (!formData.minPlayers || isNaN(minPlayers) || minPlayers < 1) {
      newErrors.minPlayers = 'Valid minimum players required';
    }

    if (!formData.maxPlayers || isNaN(maxPlayers) || maxPlayers < 1) {
      newErrors.maxPlayers = 'Valid maximum players required';
    }

    if (minPlayers > maxPlayers) {
      newErrors.minPlayers = 'Min players cannot exceed max players';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validateForm()) {
      showToast('Please fix the errors in the form', 'error');
      return;
    }

    try {
      // Get selected publisher name
      const selectedPublisher = publishers.find(p => p.id === selectedPublisherId);

      const game: Game = {
        id: params.gameId || Math.random().toString(36).substr(2, 9),
        name: formData.name.trim(),
        minPlayers: parseInt(formData.minPlayers),
        maxPlayers: parseInt(formData.maxPlayers),
        imageUri: formData.imageUri,
        publisher: selectedPublisher?.name || undefined,
        categories: formData.categories,
        price: formData.price.trim() || undefined,
        acquisitionDate: formData.acquisitionDate.trim() || undefined,
        createdAt: params.mode === 'add' ? new Date().toISOString() : (await getGames()).find(g => g.id === params.gameId)?.createdAt || new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      await saveGame(game);
      showToast(params.mode === 'add' ? 'Game added to collection' : 'Game updated', 'success');
      router.back();
    } catch (error) {
      showToast('Error saving game', 'error');
    }
  };

  const handleDelete = () => {
    if (params.mode === 'edit' && params.gameId) {
      Alert.alert(
        'Delete Game',
        'Are you sure you want to delete this game from your collection?',
        [
          { text: 'Cancel', style: 'cancel' },
          { 
            text: 'Delete', 
            style: 'destructive',
            onPress: async () => {
              try {
                await deleteGame(params.gameId!);
                showToast('Game deleted from collection', 'success');
                router.back();
              } catch (error) {
                showToast('Error deleting game', 'error');
              }
            }
          },
        ]
      );
    }
  };

  const updateFormData = (key: keyof GameFormData, value: any) => {
    setFormData(prev => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors(prev => ({ ...prev, [key]: undefined }));
    }
  };

  const handleDateChange = (event: any, date?: Date) => {
    if (Platform.OS === 'android') {
      setShowDatePicker(false);
    }
    
    if (date) {
      setSelectedDate(date);
      const formattedDate = date.toISOString().split('T')[0]; // YYYY-MM-DD format
      updateFormData('acquisitionDate', formattedDate);
    }
  };

  const showDatePickerModal = () => {
    setShowDatePicker(true);
  };

  const hideDatePicker = () => {
    setShowDatePicker(false);
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <ArrowLeft size={24} color="#374151" />
        </TouchableOpacity>
        <Text style={styles.title}>
          {params.mode === 'add' ? 'Add Game' : 'Edit Game'}
        </Text>
        <View style={styles.headerActions}>
          {params.mode === 'edit' && (
            <TouchableOpacity style={styles.deleteButton} onPress={handleDelete}>
              <Trash2 size={20} color="#EF4444" />
            </TouchableOpacity>
          )}
          <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
            <Check size={20} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.form}>
          {/* Game Name */}
          <View style={styles.field}>
            <Text style={styles.label}>Game Name *</Text>
            <TextInput
              style={[styles.input, errors.name && styles.inputError]}
              value={formData.name}
              onChangeText={(value) => updateFormData('name', value)}
              placeholder="Enter game name"
              placeholderTextColor="#9CA3AF"
            />
            {errors.name && <Text style={styles.errorText}>{errors.name}</Text>}
          </View>

          {/* Players */}
          <View style={styles.playersContainer}>
            <View style={[styles.field, styles.playerField]}>
              <Text style={styles.label}>Min Players *</Text>
              <TextInput
                style={[styles.input, errors.minPlayers && styles.inputError]}
                value={formData.minPlayers}
                onChangeText={(value) => updateFormData('minPlayers', value)}
                placeholder="1"
                keyboardType="numeric"
                placeholderTextColor="#9CA3AF"
              />
              {errors.minPlayers && <Text style={styles.errorText}>{errors.minPlayers}</Text>}
            </View>

            <View style={[styles.field, styles.playerField]}>
              <Text style={styles.label}>Max Players *</Text>
              <TextInput
                style={[styles.input, errors.maxPlayers && styles.inputError]}
                value={formData.maxPlayers}
                onChangeText={(value) => updateFormData('maxPlayers', value)}
                placeholder="4"
                keyboardType="numeric"
                placeholderTextColor="#9CA3AF"
              />
              {errors.maxPlayers && <Text style={styles.errorText}>{errors.maxPlayers}</Text>}
            </View>
          </View>

          {/* Image Picker */}
          <ImagePicker
            imageUri={formData.imageUri}
            onImageSelected={(uri) => updateFormData('imageUri', uri)}
          />

          {/* Publisher */}
          <Picker
            label="Publisher"
            items={publishers}
            selectedId={selectedPublisherId}
            onSelectionChange={(id, name) => {
              setSelectedPublisherId(id);
              updateFormData('publisher', name || '');
            }}
            placeholder="Select a publisher"
          />

          {/* Categories */}
          <CategoryPicker
            selectedCategories={formData.categories}
            onCategoriesChange={(categories) => updateFormData('categories', categories)}
          />

          {/* Price */}
          <View style={styles.field}>
            <Text style={styles.label}>Price</Text>
            <TextInput
              style={styles.input}
              value={formData.price}
              onChangeText={(value) => updateFormData('price', value)}
              placeholder="$29.99"
              keyboardType="numeric"
              placeholderTextColor="#9CA3AF"
            />
          </View>

          {/* Acquisition Date */}
          <View style={styles.field}>
            <Text style={styles.label}>Data da compra</Text>
            <TouchableOpacity style={styles.dateInput} onPress={showDatePickerModal}>
              <Text style={[
                styles.dateText, 
                !formData.acquisitionDate && styles.dateTextPlaceholder
              ]}>
                {formData.acquisitionDate || 'Select date'}
              </Text>
            </TouchableOpacity>
            {showDatePicker && (
              <DateTimePicker
                value={selectedDate}
                mode="date"
                display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                onChange={handleDateChange}
                maximumDate={new Date()}
              />
            )}
            {Platform.OS === 'ios' && showDatePicker && (
              <View style={styles.datePickerActions}>
                <TouchableOpacity style={styles.datePickerButton} onPress={hideDatePicker}>
                  <Text style={styles.datePickerButtonText}>Done</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        </View>
      </ScrollView>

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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 16,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  backButton: {
    padding: 8,
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
    color: '#111827',
  },
  headerActions: {
    flexDirection: 'row',
    gap: 8,
  },
  deleteButton: {
    backgroundColor: '#FEF2F2',
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  saveButton: {
    backgroundColor: '#3B82F6',
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    flex: 1,
  },
  form: {
    padding: 16,
  },
  field: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: '#111827',
  },
  inputError: {
    borderColor: '#EF4444',
  },
  errorText: {
    fontSize: 14,
    color: '#EF4444',
    marginTop: 4,
  },
  playersContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  playerField: {
    flex: 1,
  },
  dateInput: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    minHeight: 48,
    justifyContent: 'center',
  },
  dateText: {
    fontSize: 16,
    color: '#111827',
  },
  dateTextPlaceholder: {
    color: '#9CA3AF',
  },
  datePickerActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 8,
  },
  datePickerButton: {
    backgroundColor: '#3B82F6',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  datePickerButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
});