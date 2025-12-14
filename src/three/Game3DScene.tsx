import { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Environment, PerspectiveCamera } from '@react-three/drei';
import { GameState, Card as CardType, Player } from '../types/game';
import { Table3D } from './Table3D';
import { Card3D, CardBack3D } from './Card3D';
import { BeanCounter3D } from './BeanCounter3D';

interface Game3DSceneProps {
  gameState: GameState;
  selectedCardId: string | null;
  onCardClick: (cardId: string) => void;
  canPlayCard: (player: Player, card: CardType) => boolean;
  currentUserId?: string;
  isOnline?: boolean;
}

const playerPositions: [number, number, number][] = [
  [0, 0, 4],
  [-4, 0, 1],
  [4, 0, 1],
  [-3, 0, -3],
  [3, 0, -3],
];

const LoadingFallback = () => (
  <mesh>
    <boxGeometry args={[1, 1, 1]} />
    <meshStandardMaterial color="#ff6b35" />
  </mesh>
);

export const Game3DScene = ({
  gameState,
  selectedCardId,
  onCardClick,
  canPlayCard,
  currentUserId,
  isOnline = false,
}: Game3DSceneProps) => {
  const localPlayer = isOnline && currentUserId
    ? gameState.players.find(p => p.id === currentUserId)
    : gameState.players.find(p => p.isHuman);
  
  const currentPlayer = gameState.players[gameState.currentPlayerIndex];
  const isMyTurn = localPlayer?.id === currentPlayer?.id;

  return (
    <div style={{ width: '100%', height: '100%', position: 'relative' }}>
      <Canvas shadows>
        <Suspense fallback={<LoadingFallback />}>
          <PerspectiveCamera makeDefault position={[0, 8, 10]} fov={50} />
          <OrbitControls 
            enablePan={false} 
            minDistance={5} 
            maxDistance={20}
            maxPolarAngle={Math.PI / 2.2}
          />
          
          <ambientLight intensity={0.4} />
          <directionalLight
            position={[5, 10, 5]}
            intensity={1}
            castShadow
            shadow-mapSize={[1024, 1024]}
          />
          <pointLight position={[-5, 5, -5]} intensity={0.3} color="#ff6b35" />

          <Table3D pot={gameState.pot} can={gameState.can} />

          {gameState.players.map((player, index) => (
            <BeanCounter3D
              key={player.id}
              player={player}
              position={playerPositions[index] || [0, 0, 0]}
              isCurrentPlayer={player.id === currentPlayer?.id}
            />
          ))}

          {localPlayer && (
            <group position={[0, 0.5, 5.5]}>
              {localPlayer.hand.map((card, index) => {
                const totalCards = localPlayer.hand.length;
                const fanRadius = 4;
                const maxFanAngle = Math.min(Math.PI * 0.4, totalCards * 0.12);
                const angleStep = totalCards > 1 ? maxFanAngle / (totalCards - 1) : 0;
                const startAngle = -maxFanAngle / 2;
                const cardAngle = startAngle + index * angleStep;
                
                const x = Math.sin(cardAngle) * fanRadius;
                const z = -Math.cos(cardAngle) * fanRadius + fanRadius;
                const y = Math.cos(cardAngle * 2) * 0.15;
                
                const rotation: [number, number, number] = [-0.4, -cardAngle, 0];

                return (
                  <Card3D
                    key={card.id}
                    card={card}
                    position={[x, y, z]}
                    rotation={rotation}
                    isSelected={card.id === selectedCardId}
                    isPlayable={isMyTurn && canPlayCard(localPlayer, card)}
                    onClick={() => {
                      if (isMyTurn && canPlayCard(localPlayer, card)) {
                        onCardClick(card.id);
                      }
                    }}
                  />
                );
              })}
            </group>
          )}

          {gameState.players.map((player, playerIndex) => {
            if (player.id === localPlayer?.id) return null;
            const basePos = playerPositions[playerIndex] || [0, 0, 0];
            const facingAngle = Math.atan2(-basePos[0], -basePos[2]);
            
            return (
              <group key={player.id} position={[basePos[0], basePos[1] + 0.5, basePos[2] - 0.5]}>
                {player.hand.slice(0, 5).map((_, cardIndex) => {
                  const totalCards = Math.min(player.hand.length, 5);
                  const fanRadius = 1.5;
                  const maxFanAngle = Math.min(Math.PI * 0.25, totalCards * 0.1);
                  const angleStep = totalCards > 1 ? maxFanAngle / (totalCards - 1) : 0;
                  const startAngle = -maxFanAngle / 2;
                  const cardAngle = startAngle + cardIndex * angleStep;
                  
                  const x = Math.sin(cardAngle) * fanRadius;
                  const z = -Math.cos(cardAngle) * fanRadius + fanRadius * 0.3;
                  const y = Math.cos(cardAngle * 2) * 0.08;

                  return (
                    <CardBack3D
                      key={cardIndex}
                      position={[x, y, z]}
                      rotation={[0.3, facingAngle - cardAngle, 0]}
                    />
                  );
                })}
              </group>
            );
          })}

          <group position={[0, 0.5, -0.5]}>
            {gameState.deck.slice(0, 3).map((_, i) => (
              <CardBack3D
                key={i}
                position={[-1, i * 0.02, 0]}
                rotation={[-Math.PI / 2, 0, 0]}
              />
            ))}
          </group>

          <Environment preset="apartment" />
        </Suspense>
      </Canvas>

      <div style={{
        position: 'absolute',
        top: 16,
        left: 16,
        background: 'rgba(0, 0, 0, 0.7)',
        padding: '12px 16px',
        borderRadius: 8,
        color: 'white',
        fontSize: 14,
      }}>
        <div style={{ fontWeight: 'bold', marginBottom: 4 }}>
          Turn {gameState.turnNumber}
        </div>
        <div style={{ color: '#ff6b35' }}>
          {currentPlayer?.name}'s turn
        </div>
        <div style={{ marginTop: 4 }}>
          Actions: {gameState.actionsRemaining}
        </div>
      </div>

      {isMyTurn && gameState.phase === 'draw' && (
        <div style={{
          position: 'absolute',
          bottom: 120,
          left: '50%',
          transform: 'translateX(-50%)',
          background: '#3498db',
          padding: '12px 24px',
          borderRadius: 8,
          color: 'white',
          fontWeight: 'bold',
          cursor: 'pointer',
          boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
        }}>
          Click to Draw Card
        </div>
      )}
    </div>
  );
};
