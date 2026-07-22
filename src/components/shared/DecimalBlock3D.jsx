import React from 'react';
import { DECIMAL_BLOCKS } from '../../data/decimalData';

function rotateY(point, angleRad) {
  const [x, y, z] = point;
  const cos = Math.cos(angleRad);
  const sin = Math.sin(angleRad);
  return [x * cos - z * sin, y, x * sin + z * cos];
}
function rotateX(point, angleRad) {
  const [x, y, z] = point;
  const cos = Math.cos(angleRad);
  const sin = Math.sin(angleRad);
  return [x, y * cos - z * sin, y * sin + z * cos];
}
function project(point, width, height, scale) {
  const [x, y] = point;
  const cx = width / 2;
  const cy = height / 2;
  return [cx + x * scale, cy - y * scale];
}
function isFaceVisible(p0, p1, p2) {
  const [x0, y0] = p0;
  const [x1, y1] = p1;
  const [x2, y2] = p2;
  return (x1 - x0) * (y2 - y0) - (y1 - y0) * (x2 - x0) > 0;
}

// Geometry proportions per block type — a thousandths block is a tiny cube, a
// hundredths block stretches into a rod, a tenths block flattens into a
// sheet, and a ones (whole unit) block grows into a big cube. Reuses the same
// cube/cuboid rendering engine used across the Intellia modules.
const GEOMETRY = {
  unit:  { sx: 0.5,  sy: 0.5,  sz: 0.5,  grid: 1 },
  rod:   { sx: 1.4,  sy: 0.3,  sz: 0.3,  grid: 10 },
  flat:  { sx: 1.3,  sy: 0.15, sz: 1.3,  grid: 10 },
  cube:  { sx: 1.3,  sy: 1.3,  sz: 1.3,  grid: 10 },
};

export default function DecimalBlock3D({
  blockType = 'thousandths',
  highlight = null, // 'value' | 'grouping' | null
  rotationX = -23,
  rotationY = 0,
  size = 200,
}) {
  const block = DECIMAL_BLOCKS[blockType] || DECIMAL_BLOCKS.thousandths;
  const geo = GEOMETRY[block.geometryType] || GEOMETRY.unit;

  const width = size;
  const height = size;
  const scale = size * 0.32;
  const angleRadX = (rotationX * Math.PI) / 180;
  const angleRadY = (rotationY * Math.PI) / 180;

  const { sx, sy, sz } = geo;
  const vertices3D = [
    [sx, sy, sz], [-sx, sy, sz], [-sx, -sy, sz], [sx, -sy, sz],
    [sx, sy, -sz], [-sx, sy, -sz], [-sx, -sy, -sz], [sx, -sy, -sz],
  ];
  const faces = [
    { name: 'front', indices: [0, 1, 2, 3], colorShift: 0 },
    { name: 'top', indices: [4, 5, 1, 0], colorShift: 10 },
    { name: 'right', indices: [4, 0, 3, 7], colorShift: -10 },
    { name: 'back', indices: [5, 4, 7, 6], colorShift: -20 },
    { name: 'left', indices: [1, 5, 6, 2], colorShift: -15 },
    { name: 'bottom', indices: [3, 2, 6, 7], colorShift: 20 },
  ];

  const projectedVertices = vertices3D.map(v => {
    const vY = rotateY(v, angleRadY);
    const vX = rotateX(vY, angleRadX);
    return project(vX, width, height, scale);
  });

  const colorsMap = {
    thousandths: { base: '#4A90D9', light: '#7FA8F5', shadow: '#3F6BC4' },
    hundredths: { base: '#FF8A50', light: '#ffaa7a', shadow: '#d45e2b' },
    tenths: { base: '#A78BFA', light: '#c4b5fd', shadow: '#7c3aed' },
    ones: { base: '#34D399', light: '#6ee7b7', shadow: '#059669' },
  };
  const activeColor = colorsMap[blockType] || colorsMap.thousandths;

  const processedFaces = faces.map((face) => {
    const p0 = projectedVertices[face.indices[0]];
    const p1 = projectedVertices[face.indices[1]];
    const p2 = projectedVertices[face.indices[2]];
    const visible = isFaceVisible(p0, p1, p2);
    let color = activeColor.base;
    if (face.colorShift > 0) color = activeColor.light;
    if (face.colorShift < 0) color = activeColor.shadow;
    if (highlight === 'value') color = '#FFD700';
    return { ...face, visible, color };
  });

  const visibleFaces = processedFaces.filter(f => f.visible);

  const gridLines = [];
  if (highlight === 'grouping' && geo.grid > 1) {
    const frontFace = visibleFaces.find(f => f.name === 'front' || f.name === 'top') || visibleFaces[0];
    if (frontFace) {
      const pts = frontFace.indices.map(i => projectedVertices[i]);
      const steps = Math.min(geo.grid, 10);
      for (let i = 1; i < steps; i++) {
        const t = i / steps;
        const a = [pts[0][0] + (pts[1][0] - pts[0][0]) * t, pts[0][1] + (pts[1][1] - pts[0][1]) * t];
        const b = [pts[3][0] + (pts[2][0] - pts[3][0]) * t, pts[3][1] + (pts[2][1] - pts[3][1]) * t];
        gridLines.push([a, b]);
      }
    }
  }

  return (
    <svg viewBox={`0 0 ${width} ${height}`} width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx={width / 2} cy={height - 18} rx={scale * 1.2} ry={11} fill="rgba(0,0,0,0.25)" />

      {visibleFaces.map((f, i) => {
        const pointsStr = f.indices.map(idx => projectedVertices[idx].join(',')).join(' ');
        return (
          <polygon
            key={`face-${i}`}
            points={pointsStr}
            fill={f.color}
            stroke="#21124a"
            strokeWidth="1.5"
            className={highlight === 'value' ? 'pulse-highlight' : ''}
            style={{ transition: 'fill 0.2s ease' }}
          />
        );
      })}

      {gridLines.map((line, i) => (
        <line key={`grid-${i}`} x1={line[0][0]} y1={line[0][1]} x2={line[1][0]} y2={line[1][1]} stroke="#21124a" strokeWidth="1" opacity="0.55" />
      ))}

      <g transform={`translate(${width / 2}, ${height * 0.16})`}>
        <rect x={-40} y={-14} width="80" height="26" rx="8" fill="#1b103c" stroke={activeColor.base} strokeWidth="1.5" />
        <text x="0" y="4" textAnchor="middle" fill="#ffbe1a" fontSize="12" fontWeight="800" fontFamily="var(--font-display)">
          {block.value} ({block.fraction})
        </text>
      </g>
    </svg>
  );
}
