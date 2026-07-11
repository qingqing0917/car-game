const KH = 'https://github.com/KhronosGroup/glTF-Sample-Assets';
const PH = 'https://polyhaven.com';

export const ASSETS = Object.freeze({
  playerCar: {
    url: '/assets/race3d/vehicles/player-car.glb',
    source: `${KH}/tree/2bac6f8c57bf471df0d2a1e8a8ec023c7801dddf/Models/CarConcept`,
    license: 'CC-BY-4.0',
    scale: 0.92,
    rotationY: Math.PI,
    wheels: ['WheelFrontL', 'WheelFrontR', 'WheelRearL', 'WheelRearR'],
  },
  opponentCar: {
    url: '/assets/race3d/vehicles/opponent-car.glb',
    source: `${KH}/tree/2bac6f8c57bf471df0d2a1e8a8ec023c7801dddf/Models/ToyCar`,
    license: 'CC0-1.0',
    scale: 0.86,
    rotationY: Math.PI,
    wheels: [],
  },
  daylight: {
    url: '/assets/race3d/environment/daylight.hdr',
    source: `${PH}/a/kloofendal_48d_partly_cloudy_puresky`,
    license: 'CC0-1.0',
  },
  asphaltDiffuse: {
    url: '/assets/race3d/textures/asphalt-diffuse.jpg',
    source: `${PH}/a/aerial_asphalt_01`,
    license: 'CC0-1.0',
  },
  asphaltNormal: {
    url: '/assets/race3d/textures/asphalt-normal.jpg',
    source: `${PH}/a/aerial_asphalt_01`,
    license: 'CC0-1.0',
  },
  asphaltRoughness: {
    url: '/assets/race3d/textures/asphalt-roughness.jpg',
    source: `${PH}/a/aerial_asphalt_01`,
    license: 'CC0-1.0',
  },
});
