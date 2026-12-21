import * as THREE from "three";

const SCALE = 0.025;
const to3D = (x: number, y: number): [number, number] => [
  (x - 85) * SCALE,
  (31.5 - y) * SCALE,
];

/**
 * Exact 3D extruded beveled geometry of the official UPSHIFT italic UP monogram
 * and bent upward-right shift arrow. Centered cleanly at (0, 0, 0).
 */
export function createUpMarkGeometries() {
  // 1. Continuous italic "UP" ribbon (smooth cubic Beziers matching BrandMark.tsx)
  const ribbon = new THREE.Shape();
  ribbon.moveTo(...to3D(18.8, 4.0));
  ribbon.lineTo(...to3D(40.0, 4.0));
  ribbon.lineTo(...to3D(27.9, 35.0));
  ribbon.bezierCurveTo(
    ...to3D(26.2, 39.6),
    ...to3D(28.4, 44.0),
    ...to3D(33.8, 44.0)
  );
  ribbon.lineTo(...to3D(47.6, 44.0));
  ribbon.bezierCurveTo(
    ...to3D(54.0, 44.0),
    ...to3D(58.6, 41.2),
    ...to3D(61.2, 36.2)
  );
  ribbon.lineTo(...to3D(71.8, 11.4));
  ribbon.bezierCurveTo(
    ...to3D(74.0, 6.5),
    ...to3D(78.2, 4.0),
    ...to3D(84.2, 4.0)
  );
  ribbon.lineTo(...to3D(146.5, 4.0));
  ribbon.bezierCurveTo(
    ...to3D(160.2, 4.0),
    ...to3D(168.4, 13.4),
    ...to3D(166.0, 26.2)
  );
  ribbon.bezierCurveTo(
    ...to3D(163.5, 39.8),
    ...to3D(153.2, 49.8),
    ...to3D(139.2, 50.0)
  );
  ribbon.lineTo(...to3D(116.5, 50.0));
  ribbon.lineTo(...to3D(125.4, 36.6));
  ribbon.lineTo(...to3D(132.8, 36.2));
  ribbon.bezierCurveTo(
    ...to3D(138.8, 35.8),
    ...to3D(143.0, 31.2),
    ...to3D(143.0, 25.8)
  );
  ribbon.bezierCurveTo(
    ...to3D(143.0, 21.4),
    ...to3D(139.8, 19.0),
    ...to3D(134.8, 19.0)
  );
  ribbon.lineTo(...to3D(93.4, 19.0));
  ribbon.bezierCurveTo(
    ...to3D(91.6, 19.0),
    ...to3D(90.4, 20.0),
    ...to3D(89.6, 21.8)
  );
  ribbon.lineTo(...to3D(81.8, 41.4));
  ribbon.bezierCurveTo(
    ...to3D(77.6, 51.8),
    ...to3D(68.4, 59.0),
    ...to3D(54.6, 59.0)
  );
  ribbon.lineTo(...to3D(24.4, 59.0));
  ribbon.bezierCurveTo(
    ...to3D(9.8, 59.0),
    ...to3D(1.6, 49.6),
    ...to3D(5.2, 36.8)
  );
  ribbon.closePath();

  // 2. Kinetic bent upward-right arrow
  const arrow = new THREE.Shape();
  arrow.moveTo(...to3D(78.4, 59.0));
  arrow.lineTo(...to3D(84.2, 44.4));
  arrow.lineTo(...to3D(98.8, 33.8));
  arrow.lineTo(...to3D(94.8, 28.0));
  arrow.lineTo(...to3D(125.8, 28.0));
  arrow.lineTo(...to3D(112.4, 50.2));
  arrow.lineTo(...to3D(108.2, 46.0));
  arrow.lineTo(...to3D(99.0, 53.2));
  arrow.lineTo(...to3D(96.4, 59.0));
  arrow.closePath();

  const extrudeSettings: THREE.ExtrudeGeometryOptions = {
    depth: 0.28,
    bevelEnabled: true,
    bevelSegments: 2,
    steps: 1,
    bevelSize: 0.018,
    bevelThickness: 0.03,
    curveSegments: 10,
  };

  const uGeometry = new THREE.ExtrudeGeometry(ribbon, extrudeSettings);
  const pGeometry = new THREE.ExtrudeGeometry(arrow, extrudeSettings);

  uGeometry.translate(0, 0, -0.14);
  pGeometry.translate(0, 0, -0.14);

  uGeometry.computeVertexNormals();
  pGeometry.computeVertexNormals();

  return { uGeometry, pGeometry };
}
