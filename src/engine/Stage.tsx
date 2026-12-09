// A ThreeCanvas configured for the house look: native-resolution DPR, soft shadows, no tone mapping
// (flat toon colours stay exactly as specified), driven by an explicit CamState each frame.
import React from 'react';
import * as THREE from 'three';
import { ThreeCanvas } from '@remotion/three';
import { useThree, useFrame } from '@react-three/fiber';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { BokehPass } from 'three/examples/jsm/postprocessing/BokehPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { LOOK } from './materials';
import type { CamState } from './cam';

const CameraRig: React.FC<{ c: CamState }> = ({ c }) => {
  const { camera, size } = useThree();
  const cam = camera as THREE.PerspectiveCamera;
  cam.fov = c.fov;
  cam.aspect = size.width / size.height;
  cam.near = 0.05;
  cam.far = 900;
  cam.position.copy(c.pos);
  cam.up.set(0, 1, 0);
  cam.lookAt(c.look);
  if (c.roll) cam.rotateZ((c.roll * Math.PI) / 180);
  cam.updateProjectionMatrix();
  cam.updateMatrixWorld();
  return null;
};

/** Writes the view-space rim direction: from upper-left-behind of the subject, as on IFOLOGY. */
export function setRim(dirView: [number, number, number] = [-0.55, 0.8, 0.0], color?: string, tint?: string, ambient = 0) {
  LOOK.uRimView.value.set(...dirView).normalize();
  if (color) LOOK.uRimColor.value.set(color);
  LOOK.uTint.value.set(tint || '#ffffff');
  LOOK.uRimAmbient.value = ambient;
}


/** Optional cinematic post chain: depth of field focused on the camera target + soft bloom on bright emissives. */
const PostFX: React.FC<{ cam: CamState; dof: number; bloom: number }> = ({ cam, dof, bloom }) => {
  const { gl, scene, camera, size } = useThree();
  const chain = React.useMemo(() => {
    const composer = new EffectComposer(gl);
    composer.addPass(new RenderPass(scene, camera));
    const bokeh = dof > 0 ? new BokehPass(scene, camera, { focus: 5, aperture: 0.0002, maxblur: 0.012 }) : null;
    if (bokeh) composer.addPass(bokeh);
    const bl = bloom > 0 ? new UnrealBloomPass(new THREE.Vector2(size.width, size.height), bloom, 0.45, 0.92) : null;
    if (bl) composer.addPass(bl);
    composer.addPass(new OutputPass());
    return { composer, bokeh };
  }, [gl, scene, camera, dof > 0, bloom > 0]); // eslint-disable-line react-hooks/exhaustive-deps
  useFrame(() => {
    chain.composer.setSize(size.width, size.height);
    if (chain.bokeh) {
      (chain.bokeh.uniforms as any)['focus'].value = cam.pos.distanceTo(cam.look);
      (chain.bokeh.uniforms as any)['aperture'].value = 0.0002 * dof;
    }
    chain.composer.render();
  }, 1);
  return null;
};

export const Stage: React.FC<{
  cam: CamState; width?: number; height?: number; dpr?: number; transparent?: boolean; style?: React.CSSProperties; children?: React.ReactNode; dof?: number; bloom?: number;
}> = ({ cam, width = 1920, height = 1080, dpr = 1, transparent, style, children, dof = 0, bloom = 0 }) => (
  <ThreeCanvas
    width={width}
    height={height}
    dpr={dpr}
    shadows="soft"
    flat
    style={style}
    gl={{ antialias: true, alpha: !!transparent, preserveDrawingBuffer: true, powerPreference: 'high-performance' }}
    camera={{ fov: cam.fov, near: 0.05, far: 900, position: cam.pos.toArray() }}
  >
    <CameraRig c={cam} />
    {(dof > 0 || bloom > 0) && <PostFX cam={cam} dof={dof} bloom={bloom} />}
    {children}
  </ThreeCanvas>
);
