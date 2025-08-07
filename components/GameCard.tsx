import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { Users } from 'lucide-react-native';
import { Game } from '@/types/game';

interface GameCardProps {
  game: Game;
  onPress: () => void;
}

export const GameCard: React.FC<GameCardProps> = ({ game, onPress }) => {
  const formatPlayers = () => {
    if (game.minPlayers === game.maxPlayers) {
      return `${game.minPlayers} player${game.minPlayers > 1 ? 's' : ''}`;
    }
    return `${game.minPlayers}-${game.maxPlayers} players`;
  };

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.7}>
      <View style={styles.imageContainer}>
        {game.imageUri ? (
          <Image source={{ uri: game.imageUri }} style={styles.image} />
        ) : (
          <View style={styles.placeholderImage}>
            <Text style={styles.placeholderText}>No Image</Text>
          </View>
        )}
      </View>
      
      <View style={styles.content}>
        <Text style={styles.title} numberOfLines={2}>{game.name}</Text>
        
        <View style={styles.details}>
          <View style={styles.playersContainer}>
            <Users size={16} color="#6B7280" />
            <Text style={styles.players}>{formatPlayers()}</Text>
          </View>
          
          {game.publisher && (
            <Text style={styles.publisher} numberOfLines={1}>{game.publisher}</Text>
          )}
          
          {game.categories.length > 0 && (
            <View style={styles.categories}>
              {game.categories.slice(0, 2).map((category, index) => (
                <View key={index} style={styles.categoryTag}>
                  <Text style={styles.categoryText}>{category}</Text>
                </View>
              ))}
              {game.categories.length > 2 && (
                <View style={styles.categoryTag}>
                  <Text style={styles.categoryText}>+{game.categories.length - 2}</Text>
                </View>
              )}
            </View>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    marginHorizontal: 16,
    marginVertical: 8,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
    overflow: 'hidden',
  },
  imageContainer: {
    height: 120,
    backgroundColor: '#F3F4F6',
  },
  image: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  placeholderImage: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#E5E7EB',
  },
  placeholderText: {
    color: '#9CA3AF',
    fontSize: 14,
    fontWeight: '500',
  },
  content: {
    padding: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 8,
    lineHeight: 24,
  },
  details: {
    gap: 6,
  },
  playersContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  players: {
    fontSize: 14,
    color: '#6B7280',
    fontWeight: '500',
  },
  publisher: {
    fontSize: 14,
    color: '#9CA3AF',
    fontStyle: 'italic',
  },
  categories: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 4,
  },
  categoryTag: {
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  categoryText: {
    fontSize: 12,
    color: '#374151',
    fontWeight: '500',
  },
});