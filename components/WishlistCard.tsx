import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Linking, Alert } from 'react-native';
import { ShoppingCart, Star, AlertCircle, Edit, Trash2, ExternalLink, Plus } from 'lucide-react-native';
import { WishlistItem } from '@/types/game';

interface WishlistCardProps {
  item: WishlistItem;
  onPress: (item: WishlistItem) => void;
  onDelete: (item: WishlistItem) => void;
  onAddToCollection?: (item: WishlistItem) => void;
}

export const WishlistCard: React.FC<WishlistCardProps> = ({ item, onPress, onDelete, onAddToCollection }) => {
  const handleAmazonPress = async () => {
    try {
      // Try to open Amazon app first, then fallback to browser
      const amazonAppUrl = item.amazonLink.replace('https://amazon.com', 'com.amazon.mShop://');
      const canOpenApp = await Linking.canOpenURL(amazonAppUrl);
      
      if (canOpenApp) {
        await Linking.openURL(amazonAppUrl);
      } else {
        await Linking.openURL(item.amazonLink);
      }
    } catch (error) {
      console.error('Error opening Amazon link:', error);
      Alert.alert('Error', 'Could not open Amazon link');
    }
  };

  const handleDeletePress = () => {
    Alert.alert(
      'Delete Item',
      `Are you sure you want to remove "${item.name}" from your wishlist?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: () => onDelete(item) },
      ]
    );
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return '#EF4444';
      case 'medium':
        return '#F59E0B';
      case 'low':
        return '#10B981';
      default:
        return '#6B7280';
    }
  };

  const getPriorityText = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'Alta';
      case 'medium':
        return 'Média';
      case 'low':
        return 'Baixa';
      default:
        return 'Indefinida';
    }
  };

  const getPriorityIcon = (priority: string) => {
    switch (priority) {
      case 'high':
        return <AlertCircle size={16} color="#FFFFFF" />;
      case 'medium':
        return <Star size={16} color="#FFFFFF" />;
      case 'low':
        return <ShoppingCart size={16} color="#FFFFFF" />;
      default:
        return <ShoppingCart size={16} color="#FFFFFF" />;
    }
  };

  return (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={styles.titleContainer}>
          <Text style={styles.name} numberOfLines={2}>
            {item.name}
          </Text>
          <View style={[styles.priorityBadge, { backgroundColor: getPriorityColor(item.priority) }]}>
            {getPriorityIcon(item.priority)}
            <Text style={styles.priorityText}>{getPriorityText(item.priority)}</Text>
          </View>
        </View>
        <View style={styles.actions}>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => onPress(item)}
            activeOpacity={0.7}
          >
            <Edit size={18} color="#6B7280" />
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionButton, styles.deleteButton]}
            onPress={handleDeletePress}
            activeOpacity={0.7}
          >
            <Trash2 size={18} color="#EF4444" />
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.cardContent}>
        <View style={styles.priceContainer}>
          <Text style={styles.priceLabel}>Preço:</Text>
          <Text style={styles.price}>{item.price}</Text>
        </View>

        <View style={styles.buttonContainer}>
          {onAddToCollection && (
            <TouchableOpacity
              style={styles.collectionButton}
              onPress={() => onAddToCollection(item)}
              activeOpacity={0.8}
            >
              <Plus size={16} color="#FFFFFF" />
              <Text style={styles.collectionButtonText}>Adicionar à Coleção</Text>
            </TouchableOpacity>
          )}
          
          {item.amazonLink && (
            <TouchableOpacity
              style={styles.amazonButton}
              onPress={handleAmazonPress}
              activeOpacity={0.8}
            >
              <ExternalLink size={16} color="#FFFFFF" />
              <Text style={styles.amazonButtonText}>Ver na Amazon</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      <View style={styles.cardFooter}>
        <Text style={styles.dateText}>
          Adicionado em {new Date(item.createdAt).toLocaleDateString('pt-BR')}
        </Text>
        {item.updatedAt !== item.createdAt && (
          <Text style={styles.dateText}>
            Atualizado em {new Date(item.updatedAt).toLocaleDateString('pt-BR')}
          </Text>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    marginHorizontal: 16,
    marginVertical: 8,
    padding: 16,
    shadowColor: '#000000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
    borderWidth: 1,
    borderColor: '#F3F4F6',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  titleContainer: {
    flex: 1,
    marginRight: 12,
  },
  name: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 8,
    lineHeight: 24,
  },
  priorityBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: 'flex-start',
    gap: 4,
  },
  priorityText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  actions: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    padding: 8,
    borderRadius: 8,
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  deleteButton: {
    backgroundColor: '#FEF2F2',
    borderColor: '#FECACA',
  },
  cardContent: {
    marginBottom: 12,
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  priceLabel: {
    fontSize: 14,
    color: '#6B7280',
    marginRight: 8,
  },
  price: {
    fontSize: 18,
    fontWeight: '700',
    color: '#059669',
  },
  buttonContainer: {
    gap: 8,
  },
  collectionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#10B981',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 10,
    gap: 8,
  },
  collectionButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  amazonButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FF9900',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 10,
    gap: 8,
  },
  amazonButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  cardFooter: {
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
    paddingTop: 8,
    gap: 2,
  },
  dateText: {
    fontSize: 12,
    color: '#9CA3AF',
  },
});
