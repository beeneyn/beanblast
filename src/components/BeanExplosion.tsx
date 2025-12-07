import { useEffect, useRef } from 'react';

interface BeanExplosionProps {
  active: boolean;
}

export const BeanExplosion = ({ active }: BeanExplosionProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const beansRef = useRef<Bean[]>([]);
  const animationRef = useRef<number>(0);
  const imageRef = useRef<HTMLImageElement | null>(null);

  class Bean {
    x: number;
    y: number;
    vx: number;
    vy: number;
    scale: number;
    angle: number;
    spinSpeed: number;
    markedForDeletion: boolean;
    canvasWidth: number;
    canvasHeight: number;

    constructor(canvasWidth: number, canvasHeight: number) {
      this.canvasWidth = canvasWidth;
      this.canvasHeight = canvasHeight;
      this.x = canvasWidth / 2 + (Math.random() - 0.5) * 100;
      this.y = canvasHeight + 50;
      this.vx = (Math.random() - 0.5) * 25;
      this.vy = -(Math.random() * 15 + 15);
      this.scale = Math.random() * 1.0 + 1.0;
      this.angle = Math.random() * Math.PI * 2;
      this.spinSpeed = (Math.random() - 0.5) * 0.2;
      this.markedForDeletion = false;
    }

    update() {
      const gravity = 0.5;
      this.vy += gravity;
      this.x += this.vx;
      this.y += this.vy;
      this.angle += this.spinSpeed;

      if (this.y > this.canvasHeight + 100) {
        this.markedForDeletion = true;
      }
    }

    draw(ctx: CanvasRenderingContext2D, image: HTMLImageElement | null) {
      ctx.save();
      ctx.translate(this.x, this.y);
      ctx.rotate(this.angle);
      ctx.scale(this.scale, this.scale);

      if (image) {
        ctx.drawImage(image, -25, -25, 50, 50);
      } else {
        ctx.font = '40px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('🫘', 0, 0);
      }

      ctx.restore();
    }
  }

  useEffect(() => {
    const img = new Image();
    img.src = '/thesvgicon.svg';
    img.onload = () => {
      imageRef.current = img;
    };
  }, []);

  useEffect(() => {
    if (!active) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    for (let i = 0; i < 40; i++) {
      beansRef.current.push(new Bean(canvas.width, canvas.height));
    }

    const burstInterval = setInterval(() => {
      for (let i = 0; i < 30; i++) {
        beansRef.current.push(new Bean(canvas.width, canvas.height));
      }
    }, 800);

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      for (let i = 0; i < beansRef.current.length; i++) {
        beansRef.current[i].update();
        beansRef.current[i].draw(ctx, imageRef.current);

        if (beansRef.current[i].markedForDeletion) {
          beansRef.current.splice(i, 1);
          i--;
        }
      }

      animationRef.current = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(animationRef.current);
      clearInterval(burstInterval);
      beansRef.current = [];
    };
  }, [active]);

  if (!active) return null;

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        zIndex: 1000,
      }}
    />
  );
};
