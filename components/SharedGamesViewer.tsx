import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  SafeAreaView,
  ScrollView,
  StatusBar,
} from 'react-native';
import { X, Users, Calendar, Tag } from 'lucide-react-native';
import { Game } from '@/types/game';

interface SharedGamesViewerProps {
  games: Game[];
  sharedBy: string;
  onClose: () => void;
}

interface SharedGameCardProps {
  game: Game;
}

function SharedGameCard({ game }: SharedGameCardProps) {
  const playersText = game.minPlayers === game.maxPlayers 
    ? `${game.minPlayers} jogador${game.minPlayers > 1 ? 'es' : ''}` 
    : `${game.minPlayers}-${game.maxPlayers} jogadores`;

  return (
    <View style={styles.gameCard}>
      <View style={styles.gameHeader}>
        <Text style={styles.gameName} numberOfLines={2}>
          {game.name}
        </Text>
        {game.price && (
          <View style={styles.priceContainer}>
            <Text style={styles.price}>{game.price}</Text>
          </View>
        )}
      </View>

      <View style={styles.gameDetails}>
        <View style={styles.detailItem}>
          <Users size={16} color="#6B7280" />
          <Text style={styles.detailText}>{playersText}</Text>
        </View>

        {game.publisher && (
          <View style={styles.detailItem}>
            <Text style={styles.publisherText}>por {game.publisher}</Text>
          </View>
        )}

        {game.acquisitionDate && (
          <View style={styles.detailItem}>
            <Calendar size={16} color="#6B7280" />
            <Text style={styles.detailText}>
              Adquirido em {new Date(game.acquisitionDate).toLocaleDateString('pt-BR')}
            </Text>
          </View>
        )}
      </View>

      {game.categories.length > 0 && (
        <View style={styles.categoriesContainer}>
          <Tag size={14} color="#6B7280" />
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoriesScrollContent}
          >
            {game.categories.map((category, index) => (
              <View key={index} style={styles.categoryTag}>
                <Text style={styles.categoryText}>{category}</Text>
              </View>
            ))}
          </ScrollView>
        </View>
      )}
    </View>
  );
}

export function SharedGamesViewer({ games, sharedBy, onClose }: SharedGamesViewerProps) {
  const renderGame = ({ item }: { item: Game }) => (
    <SharedGameCard game={item} />
  );

  const renderStats = () => {
    const totalGames = games.length;
    const avgPlayers = totalGames > 0 
      ? Math.round(games.reduce((sum, game) => sum + game.minPlayers, 0) / totalGames)
      : 0;
    const categories = [...new Set(games.flatMap(game => game.categories))];

    return (
      <View style={styles.statsSection}>
        <Text style={styles.statsTitle}>Estatísticas da Coleção</Text>
        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{totalGames}</Text>
            <Text style={styles.statLabel}>Jogos</Text>
          </View>
          
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{avgPlayers}</Text>
            <Text style={styles.statLabel}>Jogadores Médio</Text>
          </View>
          
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{categories.length}</Text>
            <Text style={styles.statLabel}>Categorias</Text>
          </View>
        </View>
      </View>
    );
  };

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Text style={styles.emptyTitle}>Coleção Vazia</Text>
      <Text style={styles.emptySubtitle}>
        Esta coleção não possui jogos ainda.
      </Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <Text style={styles.title}>Coleção de {sharedBy}</Text>
          <Text style={styles.subtitle}>
            Visualizando coleção compartilhada
          </Text>
        </View>
        <TouchableOpacity
          style={styles.closeButton}
          onPress={onClose}
        >
          <X size={24} color="#374151" />
        </TouchableOpacity>
      </View>

      <View style={styles.content}>
        {games.length > 0 ? (
          <>
            {renderStats()}
            <FlatList
              data={games}
              renderItem={renderGame}
              keyExtractor={(item) => item.id}
              contentContainerStyle={styles.listContainer}
              showsVerticalScrollIndicator={false}
              ListEmptyComponent={renderEmptyState}
            />
          </>
        ) : (
          renderEmptyState()
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  safeArea: {
    flex: 1,
  },
  content: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 20,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  headerContent: {
    flex: 1,
    marginRight: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: '#6B7280',
  },
  closeButton: {
    padding: 8,
    backgroundColor: '#F3F4F6',
    borderRadius: 8,
  },
  statsSection: {
    backgroundColor: '#FFFFFF',
    margin: 16,
    padding: 20,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  statsTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 16,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  statNumber: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1E293B',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#64748B',
    fontWeight: '500',
    textAlign: 'center',
  },
  listContainer: {
    paddingVertical: 8,
    paddingBottom: 32,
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
  },
  gameCard: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    marginVertical: 6,
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
  },
  gameHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  gameName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    flex: 1,
    lineHeight: 24,
  },
  priceContainer: {
    backgroundColor: '#F0F9FF',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    marginLeft: 12,
  },
  price: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0369A1',
  },
  gameDetails: {
    gap: 8,
    marginBottom: 12,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  detailText: {
    fontSize: 14,
    color: '#6B7280',
    flex: 1,
  },
  publisherText: {
    fontSize: 14,
    color: '#6B7280',
    fontStyle: 'italic',
  },
  categoriesContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  categoriesScrollContent: {
    gap: 6,
    paddingRight: 16,
  },
  categoryTag: {
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  categoryText: {
    fontSize: 12,
    color: '#374151',
    fontWeight: '500',
  },
});
