import { useRef } from 'react';
import { Mesh } from 'three';
import { RoundedBox, Text } from '@react-three/drei';

interface Table3DProps {
  pot: number;
  can: number;
}

export const Table3D = ({ pot, can }: Table3DProps) => {
  const tableRef = useRef<Mesh>(null);

  return (
    <group>
      <RoundedBox
        ref={tableRef}
        args={[12, 0.5, 8]}
        radius={0.2}
        smoothness={4}
        position={[0, -0.25, 0]}
      >
        <meshStandardMaterial color="#8B4513" roughness={0.8} />
      </RoundedBox>

      <RoundedBox args={[14, 0.3, 10]} radius={0.1} smoothness={4} position={[0, -0.65, 0]}>
        <meshStandardMaterial color="#5D3A1A" roughness={0.9} />
      </RoundedBox>

      <group position={[-3, 0.5, 0]}>
        <mesh>
          <cylinderGeometry args={[1.2, 1, 0.8, 32]} />
          <meshStandardMaterial color="#2C3E50" metalness={0.3} roughness={0.6} />
        </mesh>
        <Text
          position={[0, 0.5, 0]}
          fontSize={0.3}
          color="#f1c40f"
          anchorX="center"
          anchorY="middle"
        >
          POT
        </Text>
        <Text
          position={[0, 0.8, 0]}
          fontSize={0.4}
          color="#f1c40f"
          anchorX="center"
          anchorY="middle"
          font="/fonts/Inter-Bold.woff"
        >
          {pot}
        </Text>
        {Array.from({ length: Math.min(pot, 10) }).map((_, i) => (
          <mesh key={i} position={[
            Math.cos(i * 0.6) * 0.4,
            0.1 + i * 0.08,
            Math.sin(i * 0.6) * 0.4
          ]}>
            <sphereGeometry args={[0.15, 16, 16]} />
            <meshStandardMaterial color="#8B4513" roughness={0.3} />
          </mesh>
        ))}
      </group>

      <group position={[3, 0.5, 0]}>
        <mesh>
          <cylinderGeometry args={[0.8, 1, 1.2, 32]} />
          <meshStandardMaterial color="#7F8C8D" metalness={0.6} roughness={0.3} />
        </mesh>
        <Text
          position={[0, 0.8, 0]}
          fontSize={0.3}
          color="#27ae60"
          anchorX="center"
          anchorY="middle"
        >
          CAN
        </Text>
        <Text
          position={[0, 1.1, 0]}
          fontSize={0.4}
          color="#27ae60"
          anchorX="center"
          anchorY="middle"
        >
          {can}
        </Text>
        {Array.from({ length: Math.min(can, 8) }).map((_, i) => (
          <mesh key={i} position={[0, -0.3 + i * 0.12, 0]}>
            <sphereGeometry args={[0.12, 16, 16]} />
            <meshStandardMaterial color="#27ae60" roughness={0.3} />
          </mesh>
        ))}
      </group>
    </group>
  );
};
