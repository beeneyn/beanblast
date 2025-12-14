import { Text } from '@react-three/drei';
import { Player } from '../types/game';

interface BeanCounter3DProps {
  player: Player;
  position: [number, number, number];
  isCurrentPlayer: boolean;
}

const statusColors: { [key: string]: string } = {
  alive: '#27ae60',
  ghost: '#9b59b6',
  eliminated: '#7f8c8d',
};

export const BeanCounter3D = ({ player, position, isCurrentPlayer }: BeanCounter3DProps) => {
  const beanCount = Math.min(player.beans, 12);
  
  return (
    <group position={position}>
      <mesh>
        <boxGeometry args={[1.5, 0.1, 1]} />
        <meshStandardMaterial 
          color={isCurrentPlayer ? '#ff6b35' : '#2c3e50'} 
          roughness={0.6}
        />
      </mesh>

      <Text
        position={[0, 0.3, 0]}
        fontSize={0.15}
        color={statusColors[player.status] || '#ffffff'}
        anchorX="center"
        anchorY="middle"
      >
        {player.avatar} {player.name}
      </Text>

      <Text
        position={[0, 0.5, 0]}
        fontSize={0.2}
        color={statusColors[player.status] || '#ffffff'}
        anchorX="center"
        anchorY="middle"
        font="/fonts/Inter-Bold.woff"
      >
        {player.beans} 🫘
      </Text>

      {player.status === 'ghost' && (
        <Text
          position={[0, 0.7, 0]}
          fontSize={0.12}
          color="#9b59b6"
          anchorX="center"
          anchorY="middle"
        >
          👻 GHOST
        </Text>
      )}

      {player.status === 'eliminated' && (
        <Text
          position={[0, 0.7, 0]}
          fontSize={0.12}
          color="#7f8c8d"
          anchorX="center"
          anchorY="middle"
        >
          ☠️ OUT
        </Text>
      )}

      <group position={[0, 0.15, 0]}>
        {Array.from({ length: beanCount }).map((_, i) => {
          const angle = (i / beanCount) * Math.PI * 2;
          const radius = 0.4;
          return (
            <mesh
              key={i}
              position={[
                Math.cos(angle) * radius,
                0.1,
                Math.sin(angle) * radius * 0.5
              ]}
            >
              <sphereGeometry args={[0.08, 16, 16]} />
              <meshStandardMaterial 
                color={player.status === 'eliminated' ? '#7f8c8d' : '#8B4513'} 
                roughness={0.4} 
              />
            </mesh>
          );
        })}
      </group>
    </group>
  );
};
