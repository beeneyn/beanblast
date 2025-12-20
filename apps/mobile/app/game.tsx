import { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Dimensions } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Colors } from '../constants/Colors';
import { SafeAreaView } from 'react-native-safe-area-context';

const { width } = Dimensions.get('window');
const CARD_WIDTH = (width - 60) / 4;

interface GameCard {
  id: string;
  name: string;
  emoji: string;
  type: string;
  color: string;
}

export default function GameScreen() {
  const router = useRouter();
  const { mode } = useLocalSearchParams();
  const [beans, setBeans] = useState(10);
  const [potBeans, setPotBeans] = useState(0);
  const [canBeans, setCanBeans] = useState(50);
  const [actionsRemaining, setActionsRemaining] = useState(2);
  const [turn, setTurn] = useState(1);
  const [hand, setHand] = useState<GameCard[]>([
    { id: '1', name: 'Flick!', emoji: '👆', type: 'attack', color: '#e74c3c' },
    { id: '2', name: 'Fresh Can', emoji: '🥫', type: 'healing', color: '#27ae60' },
    { id: '3', name: 'Tin Can', emoji: '🛡️', type: 'defense', color: '#3498db' },
    { id: '4', name: 'Bean Burrito', emoji: '🌯', type: 'steal', color: '#f39c12' },
    { id: '5', name: 'Magic Stalk', emoji: '🌱', type: 'healing', color: '#2ecc71' },
  ]);
  const [selectedCard, setSelectedCard] = useState<string | null>(null);

  const handleCardPress = (cardId: string) => {
    setSelectedCard(selectedCard === cardId ? null : cardId);
  };

  const handleEndTurn = () => {
    setTurn(turn + 1);
    setActionsRemaining(2);
    setSelectedCard(null);
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Text style={styles.backButtonText}>← Exit</Text>
        </TouchableOpacity>
        <View style={styles.turnInfo}>
          <Text style={styles.turnText}>Turn {turn}</Text>
          <Text style={styles.actionsText}>{actionsRemaining} Actions</Text>
        </View>
      </View>

      <View style={styles.gameArea}>
        <View style={styles.opponentsRow}>
          {[1, 2, 3].map((i) => (
            <View key={i} style={styles.opponentCard}>
              <Text style={styles.opponentEmoji}>🤖</Text>
              <Text style={styles.opponentName}>CPU {i}</Text>
              <View style={styles.opponentBeans}>
                <Text style={styles.beanText}>🫘 {10 - i}</Text>
              </View>
            </View>
          ))}
        </View>

        <View style={styles.centerArea}>
          <View style={styles.potContainer}>
            <Text style={styles.potEmoji}>🍯</Text>
            <Text style={styles.potLabel}>The Pot</Text>
            <Text style={styles.potValue}>{potBeans}</Text>
          </View>
          <View style={styles.canContainer}>
            <Text style={styles.canEmoji}>🥫</Text>
            <Text style={styles.canLabel}>The Can</Text>
            <Text style={styles.canValue}>{canBeans}</Text>
          </View>
        </View>

        <View style={styles.playerArea}>
          <View style={styles.playerStats}>
            <Text style={styles.playerEmoji}>😊</Text>
            <View style={styles.statsColumn}>
              <Text style={styles.playerName}>You</Text>
              <View style={styles.beansDisplay}>
                <Text style={styles.beansText}>🫘 {beans}</Text>
              </View>
            </View>
          </View>
        </View>
      </View>

      <View style={styles.handContainer}>
        <Text style={styles.handLabel}>Your Hand</Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.handScroll}
        >
          {hand.map((card) => (
            <TouchableOpacity
              key={card.id}
              style={[
                styles.card,
                { backgroundColor: card.color },
                selectedCard === card.id && styles.cardSelected,
              ]}
              onPress={() => handleCardPress(card.id)}
            >
              <Text style={styles.cardEmoji}>{card.emoji}</Text>
              <Text style={styles.cardName} numberOfLines={2}>{card.name}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <View style={styles.actionBar}>
        {selectedCard && (
          <TouchableOpacity style={styles.playButton}>
            <Text style={styles.playButtonText}>Play Card</Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity
          style={styles.endTurnButton}
          onPress={handleEndTurn}
        >
          <Text style={styles.endTurnText}>End Turn</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    backgroundColor: Colors.primaryDark,
  },
  backButton: {
    padding: 8,
  },
  backButtonText: {
    color: Colors.text,
    fontSize: 16,
  },
  turnInfo: {
    alignItems: 'flex-end',
  },
  turnText: {
    color: Colors.accent,
    fontSize: 18,
    fontWeight: 'bold',
  },
  actionsText: {
    color: Colors.textSecondary,
    fontSize: 14,
  },
  gameArea: {
    flex: 1,
    padding: 16,
    gap: 16,
  },
  opponentsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    gap: 8,
  },
  opponentCard: {
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
    flex: 1,
    borderWidth: 1,
    borderColor: Colors.surfaceLight,
  },
  opponentEmoji: {
    fontSize: 28,
  },
  opponentName: {
    color: Colors.text,
    fontSize: 12,
    marginTop: 4,
  },
  opponentBeans: {
    marginTop: 4,
  },
  beanText: {
    color: Colors.accent,
    fontSize: 14,
    fontWeight: 'bold',
  },
  centerArea: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 40,
  },
  potContainer: {
    backgroundColor: Colors.surface,
    borderRadius: 20,
    padding: 20,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: Colors.accent,
  },
  canContainer: {
    backgroundColor: Colors.surface,
    borderRadius: 20,
    padding: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.surfaceLight,
  },
  potEmoji: {
    fontSize: 40,
  },
  canEmoji: {
    fontSize: 40,
  },
  potLabel: {
    color: Colors.textSecondary,
    fontSize: 12,
    marginTop: 4,
  },
  canLabel: {
    color: Colors.textSecondary,
    fontSize: 12,
    marginTop: 4,
  },
  potValue: {
    color: Colors.accent,
    fontSize: 24,
    fontWeight: 'bold',
  },
  canValue: {
    color: Colors.text,
    fontSize: 24,
    fontWeight: 'bold',
  },
  playerArea: {
    alignItems: 'center',
  },
  playerStats: {
    backgroundColor: Colors.primary,
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    borderWidth: 2,
    borderColor: Colors.accent,
  },
  playerEmoji: {
    fontSize: 40,
  },
  statsColumn: {
    gap: 4,
  },
  playerName: {
    color: Colors.text,
    fontSize: 18,
    fontWeight: 'bold',
  },
  beansDisplay: {
    backgroundColor: 'rgba(0,0,0,0.2)',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  beansText: {
    color: Colors.accent,
    fontSize: 18,
    fontWeight: 'bold',
  },
  handContainer: {
    backgroundColor: Colors.surface,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: Colors.surfaceLight,
  },
  handLabel: {
    color: Colors.textSecondary,
    fontSize: 12,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginLeft: 16,
    marginBottom: 8,
  },
  handScroll: {
    paddingHorizontal: 12,
    gap: 8,
  },
  card: {
    width: CARD_WIDTH,
    height: CARD_WIDTH * 1.4,
    borderRadius: 12,
    padding: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 4,
  },
  cardSelected: {
    transform: [{ translateY: -10 }],
    borderWidth: 3,
    borderColor: Colors.accent,
  },
  cardEmoji: {
    fontSize: 28,
  },
  cardName: {
    color: Colors.text,
    fontSize: 10,
    fontWeight: '600',
    textAlign: 'center',
    marginTop: 4,
  },
  actionBar: {
    flexDirection: 'row',
    padding: 16,
    gap: 12,
    backgroundColor: Colors.primaryDark,
  },
  playButton: {
    flex: 1,
    backgroundColor: Colors.success,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  playButtonText: {
    color: Colors.text,
    fontSize: 18,
    fontWeight: 'bold',
  },
  endTurnButton: {
    flex: 1,
    backgroundColor: Colors.surfaceLight,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  endTurnText: {
    color: Colors.text,
    fontSize: 18,
    fontWeight: '600',
  },
});
