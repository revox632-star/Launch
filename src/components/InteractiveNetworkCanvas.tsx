import React, { useEffect, useRef } from 'react';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  baseRadius: number;
  radius: number;
  baseAlpha: number;
  alpha: number;
  isHub: boolean;
  pulseSpeed: number;
  pulsePhase: number;
  color: string;
}

interface Ripple {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
  speed: number;
}

export const InteractiveNetworkCanvas: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    let animationFrameId: number;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resizeCanvas = () => {
      if (!canvas || !ctx) return;
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      ctx.scale(dpr, dpr);
    };

    resizeCanvas();

    const particles: Particle[] = [];
    const ripples: Ripple[] = [];

    // Calculate denser, richer cyber network mesh
    const targetCount = Math.min(
      Math.max(Math.floor((width * height) / 11500), 65),
      140
    );

    const colors = [
      '#ef4444', // Red-500
      '#dc2626', // Red-600
      '#f87171', // Red-400
      '#b91c1c', // Red-700
      '#fca5a5', // Red-300
    ];

    // Initialize particles
    for (let i = 0; i < targetCount; i++) {
      const isHub = i % 6 === 0; // Rich hub frequency
      const baseRadius = isHub ? Math.random() * 1.4 + 2.4 : Math.random() * 1.0 + 1.3;
      const baseAlpha = isHub ? Math.random() * 0.3 + 0.7 : Math.random() * 0.35 + 0.4;

      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * (isHub ? 0.35 : 0.6),
        vy: (Math.random() - 0.5) * (isHub ? 0.35 : 0.6),
        baseRadius,
        radius: baseRadius,
        baseAlpha,
        alpha: baseAlpha,
        isHub,
        pulseSpeed: Math.random() * 0.025 + 0.015,
        pulsePhase: Math.random() * Math.PI * 2,
        color: isHub ? '#ef4444' : colors[Math.floor(Math.random() * colors.length)],
      });
    }

    const pointer = {
      x: -1000,
      y: -1000,
      targetX: -1000,
      targetY: -1000,
      active: false,
      radius: 200,
    };

    const triggerRipple = (x: number, y: number) => {
      ripples.push({
        x,
        y,
        radius: 0,
        maxRadius: Math.min(width, height) * 0.35,
        alpha: 0.8,
        speed: 6,
      });

      // Disperse nearby nodes smoothly
      particles.forEach((p) => {
        const dx = p.x - x;
        const dy = p.y - y;
        const distSq = dx * dx + dy * dy;
        const maxDist = 220;
        if (distSq < maxDist * maxDist && distSq > 0) {
          const dist = Math.sqrt(distSq);
          const force = (maxDist - dist) / maxDist;
          p.vx += (dx / dist) * force * 5;
          p.vy += (dy / dist) * force * 5;
        }
      });
    };

    const handleMouseMove = (e: MouseEvent) => {
      pointer.targetX = e.clientX;
      pointer.targetY = e.clientY;
      pointer.active = true;
    };

    const handleMouseLeave = () => {
      pointer.active = false;
    };

    const handleTouchStart = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        const touch = e.touches[0];
        pointer.targetX = touch.clientX;
        pointer.targetY = touch.clientY;
        pointer.x = touch.clientX;
        pointer.y = touch.clientY;
        pointer.active = true;
        triggerRipple(touch.clientX, touch.clientY);
      }
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        const touch = e.touches[0];
        pointer.targetX = touch.clientX;
        pointer.targetY = touch.clientY;
        pointer.active = true;
      }
    };

    const handleTouchEnd = () => {
      pointer.active = false;
    };

    const handleClick = (e: MouseEvent) => {
      triggerRipple(e.clientX, e.clientY);
    };

    window.addEventListener('resize', resizeCanvas);
    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('mouseleave', handleMouseLeave);
    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: true });
    window.addEventListener('touchend', handleTouchEnd);
    window.addEventListener('click', handleClick);

    const maxConnectDistance = 150;
    const maxConnectDistanceSq = maxConnectDistance * maxConnectDistance;
    const cursorConnectDistance = 185;
    const cursorConnectDistanceSq = cursorConnectDistance * cursorConnectDistance;

    let time = 0;

    const render = () => {
      time += 0.016;

      ctx.clearRect(0, 0, width, height);

      // Smooth pointer interpolation
      if (pointer.active) {
        pointer.x += (pointer.targetX - pointer.x) * 0.15;
        pointer.y += (pointer.targetY - pointer.y) * 0.15;
      }

      // Draw subtle ambient cyber radial gradients
      const radial1 = ctx.createRadialGradient(
        width * 0.5,
        height * 0.25,
        40,
        width * 0.5,
        height * 0.25,
        width * 0.7
      );
      radial1.addColorStop(0, 'rgba(220, 38, 38, 0.08)');
      radial1.addColorStop(0.5, 'rgba(153, 27, 27, 0.03)');
      radial1.addColorStop(1, 'rgba(10, 2, 4, 0)');
      ctx.fillStyle = radial1;
      ctx.fillRect(0, 0, width, height);

      // Update and draw shockwave ripples
      for (let i = ripples.length - 1; i >= 0; i--) {
        const r = ripples[i];
        r.radius += r.speed;
        r.alpha -= 0.018;

        if (r.alpha <= 0 || r.radius >= r.maxRadius) {
          ripples.splice(i, 1);
          continue;
        }

        ctx.beginPath();
        ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(239, 68, 68, ${r.alpha * 0.75})`;
        ctx.lineWidth = 1.8;
        ctx.shadowColor = '#ef4444';
        ctx.shadowBlur = 12;
        ctx.stroke();
        ctx.shadowBlur = 0;
      }

      // Update particle positions & physics
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        // Pulse phase
        p.pulsePhase += p.pulseSpeed;
        const pulse = Math.sin(p.pulsePhase);
        p.radius = p.baseRadius + pulse * (p.isHub ? 0.8 : 0.4);
        p.alpha = Math.max(0.2, p.baseAlpha + pulse * 0.2);

        // Move
        p.x += p.vx;
        p.y += p.vy;

        // Gentle friction to return to resting speed
        p.vx *= 0.985;
        p.vy *= 0.985;

        // Keep a minimum lively drift
        const currentSpeed = Math.sqrt(p.vx * p.vx + p.vy * p.vy);
        const minSpeed = p.isHub ? 0.15 : 0.25;
        if (currentSpeed < minSpeed) {
          const angle = Math.random() * Math.PI * 2;
          p.vx += Math.cos(angle) * 0.04;
          p.vy += Math.sin(angle) * 0.04;
        }

        // Soft screen boundaries with bounce
        const margin = 20;
        if (p.x < margin) {
          p.x = margin;
          p.vx = Math.abs(p.vx) * 0.9;
        } else if (p.x > width - margin) {
          p.x = width - margin;
          p.vx = -Math.abs(p.vx) * 0.9;
        }

        if (p.y < margin) {
          p.y = margin;
          p.vy = Math.abs(p.vy) * 0.9;
        } else if (p.y > height - margin) {
          p.y = height - margin;
          p.vy = -Math.abs(p.vy) * 0.9;
        }

        // Mouse interaction (soft attraction / dynamic tethering)
        if (pointer.active) {
          const dx = pointer.x - p.x;
          const dy = pointer.y - p.y;
          const distSq = dx * dx + dy * dy;

          if (distSq < pointer.radius * pointer.radius && distSq > 0) {
            const dist = Math.sqrt(distSq);
            const force = (pointer.radius - dist) / pointer.radius;
            // Subtle pull
            p.vx += (dx / dist) * force * 0.35;
            p.vy += (dy / dist) * force * 0.35;
          }
        }
      }

      // Draw network connection lines between particles
      const pLen = particles.length;
      for (let i = 0; i < pLen; i++) {
        const p1 = particles[i];
        for (let j = i + 1; j < pLen; j++) {
          const p2 = particles[j];
          const dx = p1.x - p2.x;
          const dy = p1.y - p2.y;
          const distSq = dx * dx + dy * dy;

          if (distSq < maxConnectDistanceSq) {
            const dist = Math.sqrt(distSq);
            const lineAlpha = (1 - dist / maxConnectDistance) * (p1.isHub || p2.isHub ? 0.42 : 0.28);

            ctx.beginPath();
            ctx.moveTo(p1.x, p1.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.strokeStyle = `rgba(239, 68, 68, ${lineAlpha})`;
            ctx.lineWidth = p1.isHub && p2.isHub ? 1.3 : 0.85;
            ctx.stroke();
          }
        }
      }

      // Draw interactive laser links to pointer cursor
      if (pointer.active) {
        for (let i = 0; i < pLen; i++) {
          const p = particles[i];
          const dx = pointer.x - p.x;
          const dy = pointer.y - p.y;
          const distSq = dx * dx + dy * dy;

          if (distSq < cursorConnectDistanceSq) {
            const dist = Math.sqrt(distSq);
            const alpha = (1 - dist / cursorConnectDistance) * 0.55;

            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(pointer.x, pointer.y);
            ctx.strokeStyle = `rgba(248, 113, 113, ${alpha})`;
            ctx.lineWidth = 1.2;
            ctx.stroke();
          }
        }

        // Pointer core glow
        ctx.beginPath();
        ctx.arc(pointer.x, pointer.y, 3, 0, Math.PI * 2);
        ctx.fillStyle = '#fca5a5';
        ctx.shadowColor = '#ef4444';
        ctx.shadowBlur = 10;
        ctx.fill();
        ctx.shadowBlur = 0;
      }

      // Draw all particle nodes with layered glow
      for (let i = 0; i < pLen; i++) {
        const p = particles[i];

        if (p.isHub) {
          // Hub outer soft glow ring
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.radius * 2.2, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(239, 68, 68, ${p.alpha * 0.18})`;
          ctx.fill();

          // Hub middle ring
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.radius * 1.5, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(248, 113, 113, ${p.alpha * 0.35})`;
          ctx.fill();
        }

        // Core Node
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.shadowColor = '#ef4444';
        ctx.shadowBlur = p.isHub ? 12 : 6;
        ctx.fill();
        ctx.shadowBlur = 0;
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', resizeCanvas);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseleave', handleMouseLeave);
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleTouchEnd);
      window.removeEventListener('click', handleClick);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-0 opacity-90 transition-opacity duration-700"
    />
  );
};
