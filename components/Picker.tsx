import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  Modal, 
  FlatList, 
  SafeAreaView 
} from 'react-native';
import { ChevronDown, Check, X } from 'lucide-react-native';

interface PickerItem {
  id: string;
  name: string;
}

interface PickerProps {
  label: string;
  items: PickerItem[];
  selectedId?: string;
  onSelectionChange: (itemId: string | undefined, itemName: string | undefined) => void;
  placeholder?: string;
}

export const Picker: React.FC<PickerProps> = ({
  label,
  items,
  selectedId,
  onSelectionChange,
  placeholder = "Select an option"
}) => {
  const [modalVisible, setModalVisible] = useState(false);

  const selectedItem = items.find(item => item.id === selectedId);

  const handleSelection = (item: PickerItem | null) => {
    if (item) {
      onSelectionChange(item.id, item.name);
    } else {
      onSelectionChange(undefined, undefined);
    }
    setModalVisible(false);
  };

  const renderItem = ({ item }: { item: PickerItem }) => (
    <TouchableOpacity
      style={[
        styles.modalItem,
        selectedId === item.id && styles.selectedModalItem
      ]}
      onPress={() => handleSelection(item)}
    >
      <Text style={[
        styles.modalItemText,
        selectedId === item.id && styles.selectedModalItemText
      ]}>
        {item.name}
      </Text>
      {selectedId === item.id && (
        <Check size={20} color="#3B82F6" />
      )}
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      
      <TouchableOpacity
        style={styles.selector}
        onPress={() => setModalVisible(true)}
      >
        <Text style={[
          styles.selectorText,
          !selectedItem && styles.placeholderText
        ]}>
          {selectedItem ? selectedItem.name : placeholder}
        </Text>
        <ChevronDown size={20} color="#6B7280" />
      </TouchableOpacity>

      <Modal visible={modalVisible} animationType="slide" presentationStyle="pageSheet">
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setModalVisible(false)}>
              <X size={24} color="#6B7280" />
            </TouchableOpacity>
            <Text style={styles.modalTitle}>Select {label}</Text>
            <View style={{ width: 24 }} />
          </View>

          <FlatList
            data={[{ id: 'none', name: 'None' }, ...items]}
            renderItem={({ item }) => {
              if (item.id === 'none') {
                return (
                  <TouchableOpacity
                    style={[
                      styles.modalItem,
                      !selectedId && styles.selectedModalItem
                    ]}
                    onPress={() => handleSelection(null)}
                  >
                    <Text style={[
                      styles.modalItemText,
                      styles.noneText,
                      !selectedId && styles.selectedModalItemText
                    ]}>
                      None
                    </Text>
                    {!selectedId && (
                      <Check size={20} color="#3B82F6" />
                    )}
                  </TouchableOpacity>
                );
              }
              return renderItem({ item });
            }}
            keyExtractor={(item) => item.id}
            style={styles.modalList}
          />
        </SafeAreaView>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  selector: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    minHeight: 48,
  },
  selectorText: {
    fontSize: 16,
    color: '#111827',
    flex: 1,
  },
  placeholderText: {
    color: '#9CA3AF',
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
  modalList: {
    flex: 1,
  },
  modalItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  selectedModalItem: {
    backgroundColor: '#F0F9FF',
  },
  modalItemText: {
    fontSize: 16,
    color: '#374151',
    flex: 1,
  },
  selectedModalItemText: {
    color: '#3B82F6',
    fontWeight: '600',
  },
  noneText: {
    fontStyle: 'italic',
  },
});
