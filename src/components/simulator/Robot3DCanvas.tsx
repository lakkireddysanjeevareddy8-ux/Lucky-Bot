import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { FacialFrame, VisualStyleType } from '../../types';
import { renderLuckyFace } from '../../engine/ai/proceduralFaceEngine';

interface Robot3DCanvasProps {
  currentFrame?: FacialFrame;
  headYaw?: number; // 0 to 180 (90 = center)
  leftArm?: number; // 0 to 180 (90 = horiz, 30 = down)
  rightArm?: number; // 0 to 180 (90 = horiz, 150 = down)
  visualStyle?: VisualStyleType;
  onTouchHead?: () => void;
  onTouchLeftArm?: () => void;
  onTouchRightArm?: () => void;
}

export const Robot3DCanvas: React.FC<Robot3DCanvasProps> = ({
  currentFrame,
  headYaw = 90,
  leftArm = 30,
  rightArm = 150,
  visualStyle = 'cyberpunk_cyan',
  onTouchHead,
  onTouchLeftArm,
  onTouchRightArm
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const faceCanvasRef = useRef<HTMLCanvasElement>(document.createElement('canvas'));
  const faceTextureRef = useRef<THREE.CanvasTexture | null>(null);

  // References to 3D joints
  const headJointRef = useRef<THREE.Group | null>(null);
  const leftArmJointRef = useRef<THREE.Group | null>(null);
  const rightArmJointRef = useRef<THREE.Group | null>(null);
  const headMeshRef = useRef<THREE.Mesh | null>(null);

  // Initialize Canvas Texture for 320x240 screen
  useEffect(() => {
    const faceCanvas = faceCanvasRef.current;
    faceCanvas.width = 320;
    faceCanvas.height = 240;
    const ctx = faceCanvas.getContext('2d');
    if (ctx && currentFrame) {
      renderLuckyFace(ctx, currentFrame, 320, 240, visualStyle);
    }
    const texture = new THREE.CanvasTexture(faceCanvas);
    texture.minFilter = THREE.LinearFilter;
    faceTextureRef.current = texture;
  }, []);

  // Update Face Canvas Texture when currentFrame changes
  useEffect(() => {
    const faceCanvas = faceCanvasRef.current;
    const ctx = faceCanvas.getContext('2d');
    if (ctx && currentFrame) {
      renderLuckyFace(ctx, currentFrame, 320, 240, visualStyle);
      if (faceTextureRef.current) {
        faceTextureRef.current.needsUpdate = true;
      }
    }
  }, [currentFrame, visualStyle]);

  // Update Servos Joint Rotations
  useEffect(() => {
    if (headJointRef.current) {
      // 90 is neutral center. 0 is left (-45 deg), 180 is right (+45 deg)
      const yawRad = ((headYaw - 90) * Math.PI) / 180;
      headJointRef.current.rotation.y = -yawRad;
    }
  }, [headYaw]);

  useEffect(() => {
    if (leftArmJointRef.current) {
      // Pitch rotation around X axis
      const pitchRad = ((leftArm - 30) * Math.PI) / 180;
      leftArmJointRef.current.rotation.x = -pitchRad;
    }
  }, [leftArm]);

  useEffect(() => {
    if (rightArmJointRef.current) {
      // Pitch rotation around X axis
      const pitchRad = ((rightArm - 150) * Math.PI) / 180;
      rightArmJointRef.current.rotation.x = pitchRad;
    }
  }, [rightArm]);

  // Setup Three.js Scene, Camera, Lights, and Robot Mesh
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 400;
    const height = container.clientHeight || 360;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0c101d);

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    camera.position.set(0, 1.4, 4.2);
    camera.lookAt(0, 0.9, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    // --- LIGHTING ---
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.85);
    scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0xffffff, 1.2);
    dirLight.position.set(3, 5, 4);
    dirLight.castShadow = true;
    scene.add(dirLight);

    const rimLight = new THREE.DirectionalLight(0x00f0ff, 1.8);
    rimLight.position.set(-3, 2, -3);
    scene.add(rimLight);

    const bottomGlow = new THREE.PointLight(0x00e5ff, 2, 5);
    bottomGlow.position.set(0, 0.1, 0);
    scene.add(bottomGlow);

    // --- MATERIALS ---
    const whitePlastic = new THREE.MeshStandardMaterial({
      color: 0xedf2f7,
      roughness: 0.25,
      metalness: 0.1
    });

    const darkAccent = new THREE.MeshStandardMaterial({
      color: 0x1a202c,
      roughness: 0.35,
      metalness: 0.5
    });

    const glowNeon = new THREE.MeshBasicMaterial({
      color: 0x00f0ff
    });

    // --- BASE & PEDESTAL ---
    const baseGroup = new THREE.Group();

    // Ground platform
    const platformGeo = new THREE.CylinderGeometry(1.2, 1.3, 0.12, 48);
    const platformMat = new THREE.MeshStandardMaterial({ color: 0x111625, roughness: 0.8 });
    const platform = new THREE.Mesh(platformGeo, platformMat);
    platform.position.y = -0.06;
    platform.receiveShadow = true;
    baseGroup.add(platform);

    // Glowing base ring
    const ringGeo = new THREE.TorusGeometry(1.0, 0.025, 16, 64);
    ringGeo.rotateX(Math.PI / 2);
    const ring = new THREE.Mesh(ringGeo, glowNeon);
    ring.position.y = 0.02;
    baseGroup.add(ring);

    // Body Capsule (Torso)
    const bodyGeo = new THREE.CylinderGeometry(0.55, 0.65, 0.9, 32);
    const bodyMesh = new THREE.Mesh(bodyGeo, whitePlastic);
    bodyMesh.position.y = 0.52;
    bodyMesh.castShadow = true;
    baseGroup.add(bodyMesh);

    // Torso Center Badge
    const badgeGeo = new THREE.BoxGeometry(0.2, 0.2, 0.05);
    const badgeMesh = new THREE.Mesh(badgeGeo, darkAccent);
    badgeMesh.position.set(0, 0.55, 0.58);
    baseGroup.add(badgeMesh);

    const badgeLed = new THREE.Mesh(new THREE.SphereGeometry(0.04, 16, 16), glowNeon);
    badgeLed.position.set(0, 0.55, 0.61);
    baseGroup.add(badgeLed);

    // Neck Ring Mount
    const neckGeo = new THREE.CylinderGeometry(0.3, 0.32, 0.12, 32);
    const neckMesh = new THREE.Mesh(neckGeo, darkAccent);
    neckMesh.position.y = 1.02;
    baseGroup.add(neckMesh);

    // --- HEAD JOINT (Yaw Rotation) ---
    const headJoint = new THREE.Group();
    headJoint.position.set(0, 1.1, 0);
    headJointRef.current = headJoint;

    // Head Exterior Capsule
    const headGeo = new THREE.CylinderGeometry(0.65, 0.65, 0.6, 32);
    const headMesh = new THREE.Mesh(headGeo, whitePlastic);
    headMesh.position.y = 0.35;
    headMesh.castShadow = true;
    headMeshRef.current = headMesh;
    headJoint.add(headMesh);

    // Head Top Cap (Dome)
    const domeGeo = new THREE.SphereGeometry(0.65, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2);
    const domeMesh = new THREE.Mesh(domeGeo, whitePlastic);
    domeMesh.position.y = 0.65;
    headJoint.add(domeMesh);

    // Antenna on top
    const antennaStem = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.25), darkAccent);
    antennaStem.position.set(0, 1.35, 0);
    headJoint.add(antennaStem);

    const antennaTip = new THREE.Mesh(new THREE.SphereGeometry(0.06, 16, 16), glowNeon);
    antennaTip.position.set(0, 1.5, 0);
    headJoint.add(antennaTip);

    // Dark Visor Face Shield (Recessed)
    const visorGeo = new THREE.BoxGeometry(0.9, 0.55, 0.1);
    const visorMat = new THREE.MeshStandardMaterial({
      color: 0x05070d,
      roughness: 0.1,
      metalness: 0.9
    });
    const visor = new THREE.Mesh(visorGeo, visorMat);
    visor.position.set(0, 0.35, 0.58);
    headJoint.add(visor);

    // Screen (320x240 Face Texture mapped here!)
    const screenGeo = new THREE.PlaneGeometry(0.8, 0.48);
    const screenMat = new THREE.MeshBasicMaterial({
      map: faceTextureRef.current || null,
      toneMapped: false
    });
    const screenMesh = new THREE.Mesh(screenGeo, screenMat);
    screenMesh.position.set(0, 0.35, 0.635);
    headJoint.add(screenMesh);

    // Cute Ear bumps
    const leftEar = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.1, 16), darkAccent);
    leftEar.rotation.z = Math.PI / 2;
    leftEar.position.set(-0.7, 0.35, 0);
    headJoint.add(leftEar);

    const rightEar = leftEar.clone();
    rightEar.position.set(0.7, 0.35, 0);
    headJoint.add(rightEar);

    baseGroup.add(headJoint);

    // --- ARMS (Shoulder Pitch Joints) ---
    // Left Arm
    const leftArmJoint = new THREE.Group();
    leftArmJoint.position.set(-0.68, 0.68, 0);
    leftArmJointRef.current = leftArmJoint;

    const shoulderGeo = new THREE.SphereGeometry(0.12, 16, 16);
    const leftShoulder = new THREE.Mesh(shoulderGeo, darkAccent);
    leftArmJoint.add(leftShoulder);

    const armSegmentGeo = new THREE.CylinderGeometry(0.08, 0.07, 0.45, 16);
    armSegmentGeo.translate(0, -0.22, 0);
    const leftArmMesh = new THREE.Mesh(armSegmentGeo, whitePlastic);
    leftArmJoint.add(leftArmMesh);

    // Hand Paddle
    const handGeo = new THREE.BoxGeometry(0.12, 0.14, 0.06);
    const leftHand = new THREE.Mesh(handGeo, darkAccent);
    leftHand.position.set(0, -0.5, 0);
    leftArmJoint.add(leftHand);

    baseGroup.add(leftArmJoint);

    // Right Arm
    const rightArmJoint = new THREE.Group();
    rightArmJoint.position.set(0.68, 0.68, 0);
    rightArmJointRef.current = rightArmJoint;

    const rightShoulder = new THREE.Mesh(shoulderGeo, darkAccent);
    rightArmJoint.add(rightShoulder);

    const rightArmMesh = new THREE.Mesh(armSegmentGeo, whitePlastic);
    rightArmJoint.add(rightArmMesh);

    const rightHand = new THREE.Mesh(handGeo, darkAccent);
    rightHand.position.set(0, -0.5, 0);
    rightArmJoint.add(rightHand);

    baseGroup.add(rightArmJoint);

    scene.add(baseGroup);

    // --- INTERACTIVE ORBIT ROTATION & TOUCH RAYS ---
    let isDragging = false;
    let prevMouseX = 0;
    let rotationVelocity = 0;

    const onMouseDown = (e: MouseEvent) => {
      isDragging = true;
      prevMouseX = e.clientX;
    };

    const onMouseMove = (e: MouseEvent) => {
      if (!isDragging) return;
      const deltaX = e.clientX - prevMouseX;
      prevMouseX = e.clientX;
      baseGroup.rotation.y += deltaX * 0.008;
      rotationVelocity = deltaX * 0.008;
    };

    const onMouseUp = () => {
      isDragging = false;
    };

    const dom = renderer.domElement;
    dom.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);

    // Touch click detection
    const onClick = (e: MouseEvent) => {
      const rect = dom.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      const raycaster = new THREE.Raycaster();
      raycaster.setFromCamera(new THREE.Vector2(x, y), camera);

      const intersects = raycaster.intersectObjects(scene.children, true);
      if (intersects.length > 0) {
        const hit = intersects[0].object;
        if (hit === headMesh || hit === visor || hit === screenMesh || hit === domeMesh) {
          onTouchHead?.();
        } else if (hit === leftArmMesh || hit === leftHand) {
          onTouchLeftArm?.();
        } else if (hit === rightArmMesh || hit === rightHand) {
          onTouchRightArm?.();
        }
      }
    };
    dom.addEventListener('click', onClick);

    // Animation Loop
    let reqId: number;
    const animate = () => {
      reqId = requestAnimationFrame(animate);

      // Inertial damping for orbit drag
      if (!isDragging && Math.abs(rotationVelocity) > 0.0001) {
        baseGroup.rotation.y += rotationVelocity;
        rotationVelocity *= 0.92;
      }

      renderer.render(scene, camera);
    };
    animate();

    const handleResize = () => {
      if (!container) return;
      const newW = container.clientWidth;
      const newH = container.clientHeight;
      camera.aspect = newW / newH;
      camera.updateProjectionMatrix();
      renderer.setSize(newW, newH);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(reqId);
      dom.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
      dom.removeEventListener('click', onClick);
      window.removeEventListener('resize', handleResize);
      if (container.contains(dom)) {
        container.removeChild(dom);
      }
      renderer.dispose();
    };
  }, []);

  return (
    <div className="relative w-full h-full min-h-[300px] flex items-center justify-center overflow-hidden select-none">
      <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />
      <div className="absolute top-2 right-2 flex flex-col gap-1 items-end pointer-events-none">
        <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-black/60 text-cyan-400 border border-cyan-500/30">
          3D Robot Simulator
        </span>
        <span className="text-[9px] text-slate-400">Drag to rotate • Click parts for touch</span>
      </div>
    </div>
  );
};
