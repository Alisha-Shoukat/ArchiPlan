import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { isRoom } from '../../constants';
const Box = ({ pos, size, color, wire }) => (
  <mesh position={pos} castShadow receiveShadow><boxGeometry args={size} /><meshStandardMaterial color={color} wireframe={wire} /></mesh>);
/** Plan (x, y) maps to world (x, z); meshes are positioned by centre, hence the half sizes. */
function Element({ e, plot, wire }) {
  const x = e.x + e.w / 2 - plot.w / 2, z = e.y + e.d / 2 - plot.d / 2, base = e.floor * 10.5;
  if (!isRoom(e)) return <Box pos={[x, base + e.h / 2 + 0.3, z]} size={[e.w, e.h, e.d]} color={e.color} wire={wire} />;
  const wall = (dx, dz, w, d) => <Box pos={[x + dx, base + e.h / 2, z + dz]} size={[w, e.h, d]} color="#e2e8f0" wire={wire} />;
  return (<>
    <Box pos={[x, base + 0.15, z]} size={[e.w, 0.3, e.d]} color={e.color} wire={wire} />
    {e.type !== 'Lawn' && <>{wall(0, -e.d / 2, e.w, 0.4)}{wall(0, e.d / 2, e.w, 0.4)}{wall(-e.w / 2, 0, 0.4, e.d)}{wall(e.w / 2, 0, 0.4, e.d)}</>}
  </>);
}
export default function Viewport3D({ plan, floor, stacked, wire, hour, canvasRef }) {
  const a = ((hour - 6) / 12) * Math.PI; // sun arcs east to west between 06:00 and 18:00
  return (
    <Canvas ref={canvasRef} shadows dpr={[1, 2]} gl={{ preserveDrawingBuffer: true }} camera={{ position: [40, 55, 60] }}>
      <color attach="background" args={['#020617']} />
      <ambientLight intensity={0.7} />
      <directionalLight position={[Math.cos(a) * 60, Math.sin(a) * 60 + 5, 20]} intensity={2} castShadow shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-60} shadow-camera-right={60} shadow-camera-top={60} shadow-camera-bottom={-60} />
      <Box pos={[0, -0.3, 0]} size={[plan.plot.w, 0.4, plan.plot.d]} color="#334155" />
      {plan.elements.filter((e) => stacked || e.floor === floor).map((e) => <Element key={e.id} e={e} plot={plan.plot} wire={wire} />)}
      <OrbitControls makeDefault />
    </Canvas>);
}
