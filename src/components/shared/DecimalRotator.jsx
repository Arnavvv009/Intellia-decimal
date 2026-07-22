import React, { useState, useRef, useEffect } from 'react';
import DecimalBlock3D from './DecimalBlock3D';

export default function DecimalRotator({
  blockType,
  highlight = null,
  size = 200,
  autoRotate = false,
}) {
  const [rotationX, setRotationX] = useState(-23);
  const [rotationY, setRotationY] = useState(0);
  const [userInteracted, setUserInteracted] = useState(false);
  const isDragging = useRef(false);
  const startX = useRef(0);
  const startY = useRef(0);
  const startRotationX = useRef(0);
  const startRotationY = useRef(0);

  useEffect(() => {
    if (!autoRotate || userInteracted) return;
    let animId;
    const tick = () => {
      setRotationY(prev => (prev + 0.6) % 360);
      animId = requestAnimationFrame(tick);
    };
    animId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animId);
  }, [autoRotate, userInteracted]);

  useEffect(() => {
    setUserInteracted(false);
    setRotationX(-23);
    setRotationY(0);
  }, [blockType]);

  const handleStart = (clientX, clientY) => {
    isDragging.current = true;
    setUserInteracted(true);
    startX.current = clientX;
    startY.current = clientY;
    startRotationX.current = rotationX;
    startRotationY.current = rotationY;
  };
  const handleMove = (clientX, clientY) => {
    if (!isDragging.current) return;
    const deltaX = clientX - startX.current;
    const deltaY = clientY - startY.current;
    const newRotationY = (startRotationY.current + deltaX * 1.2) % 360;
    const newRotationX = (startRotationX.current - deltaY * 1.2) % 360;
    setRotationY(newRotationY < 0 ? newRotationY + 360 : newRotationY);
    setRotationX(newRotationX < 0 ? newRotationX + 360 : newRotationX);
  };
  const handleEnd = () => { isDragging.current = false; };

  const onMouseDown = (e) => {
    handleStart(e.clientX, e.clientY);
    document.addEventListener('mousemove', onMouseMove);
    document.addEventListener('mouseup', onMouseUp);
  };
  const onMouseMove = (e) => handleMove(e.clientX, e.clientY);
  const onMouseUp = () => {
    handleEnd();
    document.removeEventListener('mousemove', onMouseMove);
    document.removeEventListener('mouseup', onMouseUp);
  };
  const onTouchStart = (e) => { if (e.touches.length) handleStart(e.touches[0].clientX, e.touches[0].clientY); };
  const onTouchMove = (e) => { if (e.touches.length) handleMove(e.touches[0].clientX, e.touches[0].clientY); };
  const onTouchEnd = () => handleEnd();

  return (
    <div
      className="view-3d-stage"
      onMouseDown={onMouseDown}
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      onTouchEnd={onTouchEnd}
      style={{ touchAction: 'none' }}
    >
      <DecimalBlock3D blockType={blockType} highlight={highlight} rotationX={rotationX} rotationY={rotationY} size={size} />
    </div>
  );
}
