import React, { useEffect, useRef } from 'react';

export const BackgroundEffects: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    // Mouse coordinates
    const mouse = { x: -1000, y: -1000, radius: 150 };

    const handleMouseMove = (e: MouseEvent) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    };

    const handleMouseLeave = () => {
      mouse.x = -1000;
      mouse.y = -1000;
    };

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseleave', handleMouseLeave);
    window.addEventListener('resize', handleResize);

    // Particle class
    class Particle {
      x: number;
      y: number;
      size: number;
      speedX: number;
      speedY: number;
      color: string;
      alpha: number;
      baseAlpha: number;

      constructor() {
        this.x = Math.random() * width;
        this.y = Math.random() * height;
        this.size = Math.random() * 2 + 0.5;
        this.speedX = (Math.random() - 0.5) * 0.15;
        this.speedY = (Math.random() - 0.5) * 0.15;
        
        // Randomly assign cyan, purple, or blue glows
        const rand = Math.random();
        if (rand < 0.4) {
          this.color = '6, 182, 212'; // cyan
        } else if (rand < 0.7) {
          this.color = '139, 92, 246'; // purple
        } else {
          this.color = '37, 99, 235'; // blue
        }
        
        this.baseAlpha = Math.random() * 0.3 + 0.1;
        this.alpha = this.baseAlpha;
      }

      update() {
        this.x += this.speedX;
        this.y += this.speedY;

        // Wrap around boundaries
        if (this.x < 0) this.x = width;
        if (this.x > width) this.x = 0;
        if (this.y < 0) this.y = height;
        if (this.y > height) this.y = 0;

        // Interactivity with mouse
        const dx = mouse.x - this.x;
        const dy = mouse.y - this.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < mouse.radius) {
          const force = (mouse.radius - distance) / mouse.radius;
          // Smoothly increase brightness when cursor is near
          this.alpha = Math.min(this.baseAlpha + force * 0.5, 0.8);
          
          // Subtle repulsion
          this.x -= (dx / distance) * force * 0.4;
          this.y -= (dy / distance) * force * 0.4;
        } else {
          // Fade back to base alpha
          if (this.alpha > this.baseAlpha) {
            this.alpha -= 0.01;
          }
        }
      }

      draw(context: CanvasRenderingContext2D) {
        context.beginPath();
        context.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        context.fillStyle = `rgba(${this.color}, ${this.alpha})`;
        context.shadowBlur = this.size * 2;
        context.shadowColor = `rgba(${this.color}, 0.5)`;
        context.fill();
        context.shadowBlur = 0; // Reset shadow for efficiency
      }
    }

    // Initialize particles
    const particleCount = Math.min(Math.floor((width * height) / 15000), 120);
    const particles: Particle[] = [];
    for (let i = 0; i < particleCount; i++) {
      particles.push(new Particle());
    }

    // Animation Loop
    const animate = () => {
      ctx.clearRect(0, 0, width, height);

      particles.forEach((particle) => {
        particle.update();
        particle.draw(ctx);
      });

      animationFrameId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseleave', handleMouseLeave);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  return (
    <div className="fixed inset-0 -z-50 overflow-hidden bg-brand-navy">
      {/* Mesh Grid overlay */}
      <div 
        className="absolute inset-0 bg-grid-pattern bg-[size:60px_60px] opacity-[0.12] pointer-events-none" 
        style={{ maskImage: 'radial-gradient(ellipse at center, black, transparent 80%)', WebkitMaskImage: 'radial-gradient(ellipse at center, black, transparent 80%)' }}
      />

      {/* Radial glows in the background */}
      {/* Huge top-center blue glow */}
      <div className="absolute top-[-20%] left-[20%] w-[60vw] h-[60vw] max-w-[800px] rounded-full bg-brand-blue/10 blur-[140px] pointer-events-none animate-pulse-slow" />
      
      {/* Mid-screen purple glow */}
      <div className="absolute top-[35%] right-[-10%] w-[50vw] h-[50vw] max-w-[600px] rounded-full bg-brand-purple/5 blur-[120px] pointer-events-none" />

      {/* Bottom cyan glow */}
      <div className="absolute bottom-[-10%] left-[5%] w-[45vw] h-[45vw] max-w-[600px] rounded-full bg-brand-cyan/5 blur-[120px] pointer-events-none" />

      {/* Canvas layer for small floating particles */}
      <canvas ref={canvasRef} className="absolute inset-0 pointer-events-none block" />
    </div>
  );
};
