import { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, TextInput, ScrollView, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { Colors } from '../constants/Colors';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function LobbyScreen() {
  const router = useRouter();
  const [joinCode, setJoinCode] = useState('');
  const [showJoinInput, setShowJoinInput] = useState(false);
  const [playerCount, setPlayerCount] = useState(4);

  const handlePlayOffline = () => {
    router.push(`/game?mode=offline&playerCount=${playerCount}`);
  };

  const handleCreateGame = () => {
    Alert.alert('Coming Soon', 'Online multiplayer will be available soon!');
  };

  const handleJoinGame = () => {
    if (joinCode.length !== 6) {
      Alert.alert('Error', 'Please enter a valid 6-digit game code');
      return;
    }
    Alert.alert('Coming Soon', 'Online multiplayer will be available soon!');
  };

  const handleFindMatch = () => {
    Alert.alert('Coming Soon', 'Matchmaking will be available soon!');
  };

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Play</Text>
          <TouchableOpacity
            style={[styles.card, styles.primaryCard]}
            onPress={handlePlayOffline}
          >
            <Text style={styles.cardEmoji}>🤖</Text>
            <View style={styles.cardContent}>
              <Text style={styles.cardTitle}>Play vs CPU</Text>
              <Text style={styles.cardDescription}>Practice against AI opponents</Text>
            </View>
          </TouchableOpacity>

          <View style={styles.playerCountContainer}>
            <Text style={styles.playerCountLabel}>Players:</Text>
            <View style={styles.playerCountButtons}>
              {[2, 3, 4, 5].map((count) => (
                <TouchableOpacity
                  key={count}
                  style={[
                    styles.playerCountButton,
                    playerCount === count && styles.playerCountButtonActive
                  ]}
                  onPress={() => setPlayerCount(count)}
                >
                  <Text style={[
                    styles.playerCountText,
                    playerCount === count && styles.playerCountTextActive
                  ]}>{count}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <TouchableOpacity
            style={[styles.card, styles.highlightCard]}
            onPress={handleFindMatch}
          >
            <Text style={styles.cardEmoji}>🔍</Text>
            <View style={styles.cardContent}>
              <Text style={styles.cardTitle}>Find Match</Text>
              <Text style={styles.cardDescription}>Auto-match with other players</Text>
            </View>
          </TouchableOpacity>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Private Games</Text>
          <TouchableOpacity
            style={styles.card}
            onPress={handleCreateGame}
          >
            <Text style={styles.cardEmoji}>🎲</Text>
            <View style={styles.cardContent}>
              <Text style={styles.cardTitle}>Create Game</Text>
              <Text style={styles.cardDescription}>Start a private room with a code</Text>
            </View>
          </TouchableOpacity>

          {showJoinInput ? (
            <View style={styles.joinContainer}>
              <TextInput
                style={styles.codeInput}
                value={joinCode}
                onChangeText={(text) => setJoinCode(text.toUpperCase())}
                placeholder="ENTER CODE"
                placeholderTextColor={Colors.textSecondary}
                maxLength={6}
                autoCapitalize="characters"
              />
              <View style={styles.joinButtons}>
                <TouchableOpacity
                  style={[styles.joinButton, styles.cancelButton]}
                  onPress={() => {
                    setShowJoinInput(false);
                    setJoinCode('');
                  }}
                >
                  <Text style={styles.joinButtonText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.joinButton, styles.confirmButton]}
                  onPress={handleJoinGame}
                >
                  <Text style={styles.joinButtonText}>Join</Text>
                </TouchableOpacity>
              </View>
            </View>
          ) : (
            <TouchableOpacity
              style={styles.card}
              onPress={() => setShowJoinInput(true)}
            >
              <Text style={styles.cardEmoji}>🔗</Text>
              <View style={styles.cardContent}>
                <Text style={styles.cardTitle}>Join Game</Text>
                <Text style={styles.cardDescription}>Enter a game code to join</Text>
              </View>
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Game Modes</Text>
          <View style={styles.modesGrid}>
            <TouchableOpacity style={styles.modeCard}>
              <Text style={styles.modeEmoji}>⚔️</Text>
              <Text style={styles.modeTitle}>Normal</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.modeCard}>
              <Text style={styles.modeEmoji}>💀</Text>
              <Text style={styles.modeTitle}>Hardcore</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.modeCard}>
              <Text style={styles.modeEmoji}>🛡️</Text>
              <Text style={styles.modeTitle}>Shields Out</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.modeCard}>
              <Text style={styles.modeEmoji}>⚙️</Text>
              <Text style={styles.modeTitle}>Custom</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 20,
    paddingBottom: 40,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    color: Colors.textSecondary,
    fontSize: 14,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 12,
  },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: Colors.surfaceLight,
  },
  primaryCard: {
    borderColor: Colors.accent,
    borderWidth: 2,
  },
  highlightCard: {
    backgroundColor: Colors.primary,
  },
  cardEmoji: {
    fontSize: 32,
  },
  cardContent: {
    flex: 1,
  },
  cardTitle: {
    color: Colors.text,
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 4,
  },
  cardDescription: {
    color: Colors.textSecondary,
    fontSize: 14,
  },
  joinContainer: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: Colors.surfaceLight,
  },
  codeInput: {
    backgroundColor: Colors.surfaceLight,
    borderRadius: 12,
    padding: 16,
    color: Colors.text,
    fontSize: 24,
    textAlign: 'center',
    letterSpacing: 8,
    fontWeight: 'bold',
  },
  joinButtons: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 16,
  },
  joinButton: {
    flex: 1,
    padding: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: Colors.surfaceLight,
  },
  confirmButton: {
    backgroundColor: Colors.primary,
  },
  joinButtonText: {
    color: Colors.text,
    fontSize: 16,
    fontWeight: '600',
  },
  modesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  modeCard: {
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    width: '48%',
    borderWidth: 1,
    borderColor: Colors.surfaceLight,
  },
  modeEmoji: {
    fontSize: 28,
    marginBottom: 8,
  },
  modeTitle: {
    color: Colors.text,
    fontSize: 14,
    fontWeight: '600',
  },
  playerCountContainer: {
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
    borderWidth: 1,
    borderColor: Colors.surfaceLight,
  },
  playerCountLabel: {
    color: Colors.text,
    fontSize: 16,
    fontWeight: '600',
  },
  playerCountButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  playerCountButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.surfaceLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  playerCountButtonActive: {
    backgroundColor: Colors.accent,
  },
  playerCountText: {
    color: Colors.text,
    fontSize: 18,
    fontWeight: 'bold',
  },
  playerCountTextActive: {
    color: Colors.background,
  },
});
