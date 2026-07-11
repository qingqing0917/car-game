import * as THREE from 'three';
import { TRACK_WIDTH } from '../config.js';
import { createTrackSamples } from './definition.js';

const Z_AXIS = new THREE.Vector3(0, 0, 1);

function roadGeometry(samples) {
  const positions = [];
  const uvs = [];
  const indices = [];
  const total = samples.at(-1).distance;

  for (const sample of samples) {
    const left = sample.center.clone().addScaledVector(sample.right, -TRACK_WIDTH / 2);
    const right = sample.center.clone().addScaledVector(sample.right, TRACK_WIDTH / 2);
    positions.push(left.x, left.y + 0.03, left.z, right.x, right.y + 0.03, right.z);
    const v = sample.distance / total * 80;
    uvs.push(0, v, 1, v);
  }
  for (let index = 0; index < samples.length - 1; index += 1) {
    const a = index * 2;
    indices.push(a, a + 1, a + 2, a + 2, a + 1, a + 3);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  geometry.computeBoundingSphere();
  return geometry;
}

function terrainGeometry(samples, width = 220) {
  const positions = [];
  const indices = [];
  for (const sample of samples) {
    const left = sample.center.clone().addScaledVector(sample.right, -width / 2);
    const right = sample.center.clone().addScaledVector(sample.right, width / 2);
    positions.push(left.x, left.y - 0.04, left.z, right.x, right.y - 0.04, right.z);
  }
  for (let index = 0; index < samples.length - 1; index += 1) {
    const a = index * 2;
    indices.push(a, a + 1, a + 2, a + 2, a + 1, a + 3);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  geometry.computeBoundingSphere();
  return geometry;
}

function edgeLine(samples, side) {
  const points = samples.map((sample) => sample.center.clone()
    .addScaledVector(sample.right, side * (TRACK_WIDTH / 2 - 0.18))
    .add(new THREE.Vector3(0, 0.08, 0)));
  return new THREE.Line(
    new THREE.BufferGeometry().setFromPoints(points),
    new THREE.LineBasicMaterial({ color: 0xf4f1df }),
  );
}

function dashedLaneLine(samples, side) {
  const points = samples.map((sample) => sample.center.clone()
    .addScaledVector(sample.right, side * TRACK_WIDTH / 4)
    .add(new THREE.Vector3(0, 0.09, 0)));
  const line = new THREE.Line(
    new THREE.BufferGeometry().setFromPoints(points),
    new THREE.LineDashedMaterial({ color: 0xf5f2df, dashSize: 5, gapSize: 8, transparent: true, opacity: 0.82 }),
  );
  line.computeLineDistances();
  return line;
}

function createProps(samples) {
  const group = new THREE.Group();
  const postGeometry = new THREE.BoxGeometry(0.14, 0.9, 0.14);
  const postMaterial = new THREE.MeshStandardMaterial({ color: 0xb6bcc1, metalness: 0.7, roughness: 0.35 });
  const postCount = Math.floor(samples.length / 6) * 2;
  const posts = new THREE.InstancedMesh(postGeometry, postMaterial, postCount);
  posts.castShadow = true;
  const railGeometry = new THREE.BoxGeometry(0.16, 0.24, 1);
  const rails = new THREE.InstancedMesh(railGeometry, postMaterial, postCount);
  rails.castShadow = true;
  const treeGeometry = new THREE.ConeGeometry(2.6, 7.5, 7);
  const treeMaterial = new THREE.MeshStandardMaterial({ color: 0x2f6738, roughness: 1 });
  const trees = new THREE.InstancedMesh(treeGeometry, treeMaterial, postCount);
  trees.castShadow = true;
  const matrix = new THREE.Matrix4();
  const railRotation = new THREE.Quaternion();
  let instance = 0;

  for (let index = 30; index < samples.length; index += 6) {
    const sample = samples[index];
    for (const side of [-1, 1]) {
      const post = sample.center.clone().addScaledVector(sample.right, side * (TRACK_WIDTH / 2 + 0.7));
      matrix.makeTranslation(post.x, post.y + 0.45, post.z);
      posts.setMatrixAt(instance, matrix);
      const next = samples[Math.min(samples.length - 1, index + 6)];
      const railMidpoint = sample.center.clone().add(next.center).multiplyScalar(0.5)
        .addScaledVector(sample.right, side * (TRACK_WIDTH / 2 + 0.7));
      const railDirection = next.center.clone().sub(sample.center);
      railRotation.setFromUnitVectors(Z_AXIS, railDirection.clone().normalize());
      matrix.compose(
        new THREE.Vector3(railMidpoint.x, railMidpoint.y + 0.78, railMidpoint.z),
        railRotation,
        new THREE.Vector3(1, 1, railDirection.length()),
      );
      rails.setMatrixAt(instance, matrix);
      const variation = 2 + Math.abs(Math.sin(index * 1.73)) * 5;
      const tree = sample.center.clone().addScaledVector(sample.right, side * (TRACK_WIDTH / 2 + 13 + variation));
      matrix.compose(
        new THREE.Vector3(tree.x, tree.y + 3.75, tree.z),
        new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), index),
        new THREE.Vector3(0.72 + variation * 0.035, 0.8 + variation * 0.025, 0.72 + variation * 0.035),
      );
      trees.setMatrixAt(instance, matrix);
      instance += 1;
    }
  }
  posts.count = instance;
  rails.count = instance;
  trees.count = instance;
  group.add(posts, rails, trees);
  return group;
}

export function buildTrack({ RAPIER, world, textures }) {
  const samples = createTrackSamples();
  const group = new THREE.Group();
  const colliders = [];
  const geometry = roadGeometry(samples);
  const terrainSurfaceGeometry = terrainGeometry(samples);
  const terrain = new THREE.Mesh(
    terrainSurfaceGeometry,
    new THREE.MeshStandardMaterial({ color: 0x8aa279, roughness: 1 }),
  );
  terrain.receiveShadow = true;
  const material = new THREE.MeshStandardMaterial({
    color: 0x8a8a8a,
    map: textures.diffuse,
    normalMap: textures.normal,
    roughnessMap: textures.roughness,
    roughness: 0.9,
    metalness: 0,
  });
  const road = new THREE.Mesh(geometry, material);
  road.receiveShadow = true;
  group.add(
    terrain,
    road,
    edgeLine(samples, -1),
    edgeLine(samples, 1),
    dashedLaneLine(samples, -1),
    dashedLaneLine(samples, 1),
  );

  const roadPositions = geometry.getAttribute('position').array;
  const roadIndices = geometry.getIndex().array;
  const terrainPositions = terrainSurfaceGeometry.getAttribute('position').array;
  const terrainIndices = terrainSurfaceGeometry.getIndex().array;
  colliders.push(world.createCollider(
    RAPIER.ColliderDesc.trimesh(
      new Float32Array(terrainPositions),
      new Uint32Array(terrainIndices),
    ).setFriction(0.72),
  ));
  colliders.push(world.createCollider(
    RAPIER.ColliderDesc.trimesh(
      new Float32Array(roadPositions),
      new Uint32Array(roadIndices),
    ).setFriction(1.05),
  ));

  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(2300, 2300, 1, 1),
    new THREE.MeshStandardMaterial({
      color: 0x8aa279,
      roughness: 1,
    }),
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.set(0, -0.7, -820);
  ground.receiveShadow = true;
  group.add(ground, createProps(samples));

  for (let index = 28; index < samples.length - 4; index += 4) {
    const start = samples[index];
    const end = samples[index + 4];
    const midpoint = start.center.clone().add(end.center).multiplyScalar(0.5);
    const tangent = end.center.clone().sub(start.center).normalize();
    const rotation = new THREE.Quaternion().setFromUnitVectors(Z_AXIS, tangent);
    const length = start.center.distanceTo(end.center) + 1;
    for (const side of [-1, 1]) {
      const rail = midpoint.clone().addScaledVector(start.right, side * (TRACK_WIDTH / 2 + 0.45));
      const railCollider = RAPIER.ColliderDesc.cuboid(0.18, 0.72, length / 2)
        .setTranslation(rail.x, rail.y + 0.62, rail.z)
        .setRotation(rotation)
        .setFriction(0.25)
        .setRestitution(0.05);
      colliders.push(world.createCollider(railCollider));
    }
  }

  let disposed = false;
  return {
    group,
    samples,
    dispose() {
      if (disposed) return;
      disposed = true;
      group.removeFromParent();
      for (const collider of colliders) world.removeCollider(collider, true);
      group.traverse((object) => {
        object.geometry?.dispose?.();
        const materials = Array.isArray(object.material) ? object.material : [object.material];
        materials.forEach((entry) => entry?.dispose?.());
      });
    },
  };
}
