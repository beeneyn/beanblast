import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { Colors } from '../constants/Colors';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth } from '../context/AuthContext';

export default function HomeScreen() {
  const router = useRouter();
  const { user, logout } = useAuth();

  return (
    <LinearGradient
      colors={[Colors.backgroundGradientStart, Colors.backgroundGradientMid, Colors.backgroundGradientEnd]}
      style={styles.gradient}
    >
      <SafeAreaView style={styles.container}>
        <View style={styles.glowOrb1} />
        <View style={styles.glowOrb2} />
        
        <View style={styles.header}>
          <Text style={styles.emoji}>🫘</Text>
          <Text style={styles.title}>Bean Blast</Text>
          <Text style={styles.subtitle}>Battle Royale Card Game</Text>
          {user && (
            <View style={styles.userInfo}>
              <Text style={styles.welcomeText}>Welcome, {user.displayName}!</Text>
              <Text style={styles.statsText}>Wins: {user.wins} | Coins: {user.coins}</Text>
            </View>
          )}
        </View>

        <View style={styles.menuContainer}>
          <TouchableOpacity
            style={styles.button}
            onPress={() => router.push('/lobby')}
            activeOpacity={0.8}
          >
            <LinearGradient
              colors={Colors.buttonGradients.primary}
              style={styles.buttonGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <Text style={styles.buttonEmoji}>🎮</Text>
              <Text style={styles.buttonText}>Play Now</Text>
            </LinearGradient>
          </TouchableOpacity>

          {!user ? (
            <>
              <TouchableOpacity
                style={styles.button}
                onPress={() => router.push('/login')}
                activeOpacity={0.8}
              >
                <LinearGradient
                  colors={Colors.buttonGradients.secondary}
                  style={styles.buttonGradient}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                >
                  <Text style={styles.buttonEmoji}>👤</Text>
                  <Text style={styles.buttonText}>Sign In</Text>
                </LinearGradient>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.button}
                onPress={() => router.push('/register')}
                activeOpacity={0.8}
              >
                <LinearGradient
                  colors={Colors.buttonGradients.special}
                  style={styles.buttonGradient}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                >
                  <Text style={styles.buttonEmoji}>✨</Text>
                  <Text style={styles.buttonText}>Create Account</Text>
                </LinearGradient>
              </TouchableOpacity>
            </>
          ) : (
            <TouchableOpacity
              style={[styles.button, styles.outlineButton]}
              onPress={logout}
              activeOpacity={0.8}
            >
              <Text style={styles.buttonEmoji}>🚪</Text>
              <Text style={[styles.buttonText, styles.outlineButtonText]}>Sign Out</Text>
            </TouchableOpacity>
          )}

          <TouchableOpacity
            style={[styles.button, styles.outlineButton]}
            onPress={() => {}}
            activeOpacity={0.8}
          >
            <Text style={styles.buttonEmoji}>📖</Text>
            <Text style={[styles.buttonText, styles.outlineButtonText]}>How to Play</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>Version 1.0.0</Text>
        </View>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradient: {
    flex: 1,
  },
  container: {
    flex: 1,
    padding: 20,
  },
  glowOrb1: {
    position: 'absolute',
    top: '15%',
    left: '10%',
    width: 200,
    height: 200,
    backgroundColor: 'rgba(255, 107, 53, 0.12)',
    borderRadius: 100,
  },
  glowOrb2: {
    position: 'absolute',
    bottom: '20%',
    right: '5%',
    width: 180,
    height: 180,
    backgroundColor: 'rgba(52, 152, 219, 0.1)',
    borderRadius: 90,
  },
  header: {
    alignItems: 'center',
    marginTop: 40,
    marginBottom: 40,
  },
  emoji: {
    fontSize: 80,
    marginBottom: 16,
  },
  title: {
    fontSize: 42,
    fontWeight: 'bold',
    color: Colors.accent,
    textShadowColor: 'rgba(255, 107, 53, 0.5)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 10,
  },
  subtitle: {
    fontSize: 18,
    color: Colors.textSecondary,
    marginTop: 8,
  },
  userInfo: {
    marginTop: 16,
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.1)',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 12,
  },
  welcomeText: {
    fontSize: 16,
    color: Colors.text,
    fontWeight: '600',
  },
  statsText: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginTop: 4,
  },
  menuContainer: {
    flex: 1,
    gap: 16,
  },
  button: {
    borderRadius: 16,
    overflow: 'hidden',
  },
  buttonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 18,
    gap: 12,
  },
  outlineButton: {
    backgroundColor: 'transparent',
    borderWidth: 2,
    borderColor: Colors.textSecondary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 18,
    gap: 12,
  },
  buttonEmoji: {
    fontSize: 24,
  },
  buttonText: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.text,
  },
  outlineButtonText: {
    color: Colors.textSecondary,
  },
  footer: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  footerText: {
    color: Colors.textSecondary,
    fontSize: 12,
  },
});
