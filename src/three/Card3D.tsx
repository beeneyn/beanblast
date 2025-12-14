import { useRef, useState } from 'react';
import { Mesh } from 'three';
import { RoundedBox, Text } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { Card as CardType } from '../types/game';

interface Card3DProps {
  card: CardType;
  position: [number, number, number];
  rotation?: [number, number, number];
  onClick?: () => void;
  isSelected?: boolean;
  isPlayable?: boolean;
}

const cardTypeColors: { [key: string]: string } = {
  attack: '#e74c3c',
  steal: '#f39c12',
  healing: '#27ae60',
  defense: '#3498db',
  special: '#9b59b6',
  wildcard: '#ff69b4',
};

export const Card3D = ({ 
  card, 
  position, 
  rotation = [0, 0, 0],
  onClick, 
  isSelected = false,
  isPlayable = true 
}: Card3DProps) => {
  const meshRef = useRef<Mesh>(null);
  const [hovered, setHovered] = useState(false);
  
  const baseColor = cardTypeColors[card.type] || '#ffffff';

  useFrame(() => {
    if (meshRef.current) {
      const targetY = position[1] + (isSelected ? 0.3 : 0) + (hovered ? 0.1 : 0);
      meshRef.current.position.y += (targetY - meshRef.current.position.y) * 0.1;
    }
  });

  return (
    <group position={position} rotation={rotation}>
      <RoundedBox
        ref={meshRef}
        args={[0.7, 1, 0.05]}
        radius={0.05}
        smoothness={4}
        onClick={onClick}
        onPointerOver={() => setHovered(true)}
        onPointerOut={() => setHovered(false)}
      >
        <meshStandardMaterial 
          color={isPlayable ? baseColor : '#666666'} 
          roughness={0.3}
          emissive={isSelected ? baseColor : '#000000'}
          emissiveIntensity={isSelected ? 0.3 : 0}
        />
      </RoundedBox>
      
      <Text
        position={[0, 0.2, 0.03]}
        fontSize={0.25}
        color="white"
        anchorX="center"
        anchorY="middle"
      >
        {card.emoji}
      </Text>
      
      <Text
        position={[0, -0.2, 0.03]}
        fontSize={0.08}
        color="white"
        anchorX="center"
        anchorY="middle"
        maxWidth={0.6}
      >
        {card.name}
      </Text>

      <Text
        position={[0.25, 0.4, 0.03]}
        fontSize={0.1}
        color="#f1c40f"
        anchorX="center"
        anchorY="middle"
      >
        {card.actionCost}
      </Text>
    </group>
  );
};

export const CardBack3D = ({ 
  position, 
  rotation = [0, 0, 0] 
}: { 
  position: [number, number, number]; 
  rotation?: [number, number, number];
}) => {
  return (
    <group position={position} rotation={rotation}>
      <RoundedBox args={[0.7, 1, 0.05]} radius={0.05} smoothness={4}>
        <meshStandardMaterial color="#1a1a2e" roughness={0.4} />
      </RoundedBox>
      <Text
        position={[0, 0, 0.03]}
        fontSize={0.3}
        color="#ff6b35"
        anchorX="center"
        anchorY="middle"
      >
        🫘
      </Text>
    </group>
  );
};
