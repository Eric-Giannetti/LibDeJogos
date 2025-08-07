import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  ScrollView,
  Alert,
  Dimensions,
  Modal,
} from 'react-native';
import { QrCode, Scan, Share2, Users, Download, X, RotateCcw } from 'lucide-react-native';
import { Game } from '@/types/game';
import { getGames } from '@/services/storage';
import { ToastManager } from '@/components/ToastManager';
import { useToast } from '@/hooks/useToast';
import QRCodeComponent from 'react-native-qrcode-svg';
import { QrCodeScanner } from '../../components/QrCodeScanner';
import { SharedGamesViewer } from '../../components/SharedGamesViewer';

const { width: screenWidth } = Dimensions.get('window');
const QR_SIZE = Math.min(screenWidth - 64, 280);

export default function ShareScreen() {
  const [games, setGames] = useState<Game[]>([]);
  const [qrData, setQrData] = useState<string>('');
  const [scannerVisible, setScannerVisible] = useState(false);
  const [sharedGamesVisible, setSharedGamesVisible] = useState(false);
  const [sharedGames, setSharedGames] = useState<Game[]>([]);
  const [sharedByUser, setSharedByUser] = useState<string>('');
  const [scannerKey, setScannerKey] = useState<number>(0); // Add key for scanner remounting
  const { toasts, showToast, removeToast } = useToast();

  const loadGames = async () => {
    try {
      const loadedGames = await getGames();
      setGames(loadedGames);
      
      if (loadedGames.length > 0) {
        const shareData = {
          version: '1.0',
          timestamp: new Date().toISOString(),
          user: 'Minha Coleção',
          games: loadedGames.map(game => ({
            id: game.id,
            name: game.name,
            minPlayers: game.minPlayers,
            maxPlayers: game.maxPlayers,
            publisher: game.publisher || '',
            categories: game.categories,
            price: game.price || '',
            acquisitionDate: game.acquisitionDate || '',
          })),
        };
        setQrData(JSON.stringify(shareData));
      } else {
        setQrData('');
      }
    } catch (error) {
      showToast('Erro ao carregar jogos', 'error');
    }
  };

  useEffect(() => {
    loadGames();
  }, []);

  const handleQRCodeScanned = (data: string) => {
    try {
      const parsedData = JSON.parse(data);
      
      // Validate the data structure
      if (
        parsedData.version &&
        parsedData.games &&
        Array.isArray(parsedData.games) &&
        parsedData.user
      ) {
        setSharedGames(parsedData.games);
        setSharedByUser(parsedData.user);
        setSharedGamesVisible(true);
        setScannerVisible(false);
        showToast(`Coleção de ${parsedData.user} carregada!`, 'success');
      } else {
        showToast('QR Code inválido ou formato não reconhecido', 'error');
        setScannerVisible(false);
      }
    } catch (error) {
      showToast('Erro ao processar QR Code. Verifique se é um código válido.', 'error');
      setScannerVisible(false);
    }
  };

  const handleOpenScanner = () => {
    setScannerKey(prev => prev + 1); // Force remount of scanner
    setScannerVisible(true);
  };

  const handleCloseScanner = () => {
    setScannerVisible(false);
  };

  const handleCloseSharedGames = () => {
    setSharedGamesVisible(false);
    // Reset shared games data
    setSharedGames([]);
    setSharedByUser('');
  };

  const handleShareQRCode = async () => {
    if (!qrData) {
      showToast('Nenhuma coleção para compartilhar', 'error');
      return;
    }

    // For now, we'll just show a message. In a real app, you could:
    // - Save QR code as image to gallery
    // - Share via system share sheet
    // - Copy data to clipboard
    Alert.alert(
      'Compartilhar Coleção',
      'Mostre este QR Code para outros usuários escanearem e visualizarem sua coleção!',
      [{ text: 'OK' }]
    );
  };

  const handleRefreshQRCode = async () => {
    showToast('Atualizando QR Code...', 'success');
    await loadGames();
  };

  const renderQRCodeSection = () => (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <QrCode size={24} color="#3B82F6" />
        <Text style={styles.sectionTitle}>Minha Coleção</Text>
        <TouchableOpacity 
          style={styles.refreshButton} 
          onPress={handleRefreshQRCode}
          activeOpacity={0.7}
        >
          <RotateCcw size={20} color="#6B7280" />
        </TouchableOpacity>
      </View>
      
      <Text style={styles.sectionDescription}>
        Compartilhe sua coleção de {games.length} {games.length === 1 ? 'jogo' : 'jogos'} através do QR Code
      </Text>

      {qrData ? (
        <View style={styles.qrContainer}>
          <View style={styles.qrCodeWrapper}>
            <QRCodeComponent
              value={qrData}
              size={QR_SIZE}
              color="#000000"
              backgroundColor="#FFFFFF"
              logoSize={QR_SIZE * 0.15}
              logoMargin={4}
              logoBorderRadius={8}
            />
          </View>
          
          <View style={styles.buttonContainer}>
            <TouchableOpacity 
              style={styles.shareButton} 
              onPress={handleShareQRCode}
              activeOpacity={0.7}
            >
              <Share2 size={20} color="#FFFFFF" />
              <Text style={styles.shareButtonText}>Compartilhar</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.refreshQRButton} 
              onPress={handleRefreshQRCode}
              activeOpacity={0.7}
            >
              <RotateCcw size={20} color="#6B7280" />
              <Text style={styles.refreshQRButtonText}>Atualizar</Text>
            </TouchableOpacity>
          </View>
        </View>
      ) : (
        <View style={styles.emptyState}>
          <Text style={styles.emptyTitle}>Nenhum jogo na coleção</Text>
          <Text style={styles.emptySubtitle}>
            Adicione jogos à sua coleção para poder compartilhá-la
          </Text>
        </View>
      )}
    </View>
  );

  const renderScanSection = () => (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <Scan size={24} color="#10B981" />
        <Text style={styles.sectionTitle}>Escanear Coleção</Text>
      </View>
      
      <Text style={styles.sectionDescription}>
        Escaneie o QR Code de outros usuários para ver suas coleções
      </Text>

      <TouchableOpacity 
        style={styles.scanButton} 
        onPress={handleOpenScanner}
        activeOpacity={0.7}
      >
        <Scan size={20} color="#FFFFFF" />
        <Text style={styles.scanButtonText}>Escanear QR Code</Text>
      </TouchableOpacity>
    </View>
  );

  const renderStatsSection = () => (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <Users size={24} color="#8B5CF6" />
        <Text style={styles.sectionTitle}>Estatísticas da Coleção</Text>
      </View>

      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{games.length}</Text>
          <Text style={styles.statLabel}>Jogos</Text>
        </View>
        
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>
            {games.length > 0 ? Math.round(games.reduce((sum, game) => sum + game.minPlayers, 0) / games.length) : 0}
          </Text>
          <Text style={styles.statLabel}>Jogadores Médio</Text>
        </View>
        
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>
            {[...new Set(games.flatMap(game => game.categories))].length}
          </Text>
          <Text style={styles.statLabel}>Categorias</Text>
        </View>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text style={styles.title}>Compartilhar</Text>
          <Text style={styles.subtitle}>
            Compartilhe sua coleção ou explore coleções de outros usuários
          </Text>
        </View>

        {renderQRCodeSection()}
        {renderScanSection()}
        {renderStatsSection()}
      </ScrollView>

      {/* QR Code Scanner Modal */}
      <Modal
        visible={scannerVisible}
        animationType="slide"
        presentationStyle="fullScreen"
        onRequestClose={handleCloseScanner}
      >
        {scannerVisible && (
          <QrCodeScanner
            key={scannerKey}
            onScanSuccess={handleQRCodeScanned}
            onClose={handleCloseScanner}
          />
        )}
      </Modal>

      {/* Shared Games Viewer Modal */}
      {sharedGamesVisible && (
        <Modal
          visible={sharedGamesVisible}
          animationType="slide"
          presentationStyle="fullScreen"
          onRequestClose={handleCloseSharedGames}
        >
          <SharedGamesViewer
            key={`shared-games-${Date.now()}`}
            games={sharedGames}
            sharedBy={sharedByUser}
            onClose={handleCloseSharedGames}
          />
        </Modal>
      )}

      <ToastManager toasts={toasts} onRemoveToast={removeToast} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 32,
  },
  header: {
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 24,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#6B7280',
    lineHeight: 24,
  },
  section: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 12,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#111827',
    flex: 1,
  },
  refreshButton: {
    padding: 8,
    borderRadius: 8,
    backgroundColor: '#F3F4F6',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  sectionDescription: {
    fontSize: 14,
    color: '#6B7280',
    lineHeight: 20,
    marginBottom: 20,
  },
  qrContainer: {
    alignItems: 'center',
  },
  qrCodeWrapper: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 6,
    marginBottom: 24,
  },
  buttonContainer: {
    flexDirection: 'row',
    gap: 12,
    width: '100%',
  },
  shareButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#3B82F6',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderRadius: 12,
    gap: 8,
    shadowColor: '#3B82F6',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  shareButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  refreshQRButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderRadius: 12,
    gap: 8,
  },
  refreshQRButtonText: {
    color: '#6B7280',
    fontSize: 16,
    fontWeight: '600',
  },
  scanButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#10B981',
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderRadius: 12,
    gap: 8,
    shadowColor: '#10B981',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  scanButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 32,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 20,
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
});
