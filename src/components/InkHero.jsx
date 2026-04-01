'use client';
import { useEffect, useRef, useState, useCallback } from 'react';
import Link from 'next/link';

const TUBES = [
  { id: 'cyan',    color: '#00AEEF', label: 'C' },
  { id: 'magenta', color: '#EC008C', label: 'M' },
  { id: 'yellow',  color: '#FFF200', label: 'Y' },
  { id: 'black',   color: '#231F20', label: 'K' },
];

export default function InkHero() {
  const sectionRef  = useRef(null);
  const canvasRef   = useRef(null);
  const logoRef     = useRef(null);
  const tubesRowRef = useRef(null);
  const rafRef      = useRef(null);
  const stateRef    = useRef({ blobs: [], streams: [], splats: [], pouring: {} });

  const [pouring, setPouring] = useState({});

  const togglePour = useCallback((id) => {
    setPouring(prev => {
      const next = { ...prev, [id]: !prev[id] };
      stateRef.current.pouring = next;
      return next;
    });
  }, []);

  useEffect(() => {
    const section  = sectionRef.current;
    const canvas   = canvasRef.current;
    const logo     = logoRef.current;
    const tubesRow = tubesRowRef.current;
    if (!section || !canvas || !logo || !tubesRow) return;

    const resize = () => {
      canvas.width  = section.offsetWidth;
      canvas.height = section.offsetHeight;
      buildCollisionMap();
    };

    const ctx = canvas.getContext('2d');

    /* ── Collision map — offscreen canvas with logo rendered as pixels ── */
    let collisionData = null;
    let colW = 0, colH = 0;
    let logoOffsetX = 0, logoOffsetY = 0;

    function buildCollisionMap() {
      canvas.width  = section.offsetWidth;
      canvas.height = section.offsetHeight;

      const sRect = section.getBoundingClientRect();
      const lRect = logo.getBoundingClientRect();
      logoOffsetX = lRect.left - sRect.left;
      logoOffsetY = lRect.top  - sRect.top;
      colW = Math.ceil(lRect.width);
      colH = Math.ceil(lRect.height);

      if (colW <= 0 || colH <= 0) return;

      /* Render SVG to offscreen canvas */
      const off = document.createElement('canvas');
      off.width  = colW;
      off.height = colH;
      const offCtx = off.getContext('2d');

      /* Serialize SVG and draw */
      const svgClone = logo.cloneNode(true);
      svgClone.setAttribute('width',  colW);
      svgClone.setAttribute('height', colH);
      const svgStr = new XMLSerializer().serializeToString(svgClone);
      const blob = new Blob([svgStr], { type: 'image/svg+xml;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const img = new Image();
      img.onload = () => {
        offCtx.drawImage(img, 0, 0, colW, colH);
        URL.revokeObjectURL(url);
        const imageData = offCtx.getImageData(0, 0, colW, colH);
        collisionData = imageData.data; // RGBA flat array
      };
      img.src = url;
    }

    buildCollisionMap();
    setTimeout(buildCollisionMap, 300);
    window.addEventListener('resize', resize);

    /* ── Check if a point hits a letter (pixel alpha > 100) ──── */
    function hitsLetter(worldX, worldY) {
      if (!collisionData) return false;
      const lx = Math.round(worldX - logoOffsetX);
      const ly = Math.round(worldY - logoOffsetY);
      if (lx < 0 || lx >= colW || ly < 0 || ly >= colH) return false;
      const idx = (ly * colW + lx) * 4;
      return collisionData[idx + 3] > 100; // alpha channel
    }

    /* Find the surface normal direction at a point on a letter edge */
    function findSlideDir(worldX, worldY) {
      /* Check pixels below-left and below-right to decide slide direction */
      const checkDist = 3;
      const leftHit  = hitsLetter(worldX - checkDist, worldY + 1);
      const rightHit = hitsLetter(worldX + checkDist, worldY + 1);
      const belowHit = hitsLetter(worldX, worldY + checkDist);

      if (belowHit) {
        /* On top of a horizontal surface — slide to nearest edge */
        if (!leftHit) return -1;
        if (!rightHit) return 1;
        return Math.random() < 0.5 ? -1 : 1;
      }
      /* On a side — slide down */
      return 0;
    }

    /* ── Get nozzle positions from tube buttons ──────────────── */
    const getNozzles = () => {
      const sRect = section.getBoundingClientRect();
      const buttons = tubesRow.querySelectorAll('button');
      return TUBES.map((t, i) => {
        const btn = buttons[i];
        if (!btn) return { ...t, x: 0, y: 0 };
        const bRect = btn.getBoundingClientRect();
        return {
          ...t,
          x: bRect.left - sRect.left + bRect.width / 2,
          y: bRect.bottom - sRect.top + 2,
        };
      });
    };

    /* ── Splat — paint stain on letter surface ───────────────── */
    class Splat {
      constructor(x, y, color, r) {
        this.x = x;
        this.y = y;
        this.color = color;
        this.r = r * (0.6 + Math.random() * 0.5);
        this.alpha = 0.3 + Math.random() * 0.25;
        this.age = 0;
        this.maxAge = 500 + Math.random() * 500;
      }
      get dead() { return this.age > this.maxAge; }
      update() { this.age++; }
      draw() {
        const fade = this.age > this.maxAge - 100 ? (this.maxAge - this.age) / 100 : 1;
        ctx.save();
        ctx.globalAlpha = this.alpha * fade;
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.ellipse(this.x, this.y, this.r, this.r * 0.65, Math.random() * 0.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    /* ── Ink blob — falls, sticks to letters, slides along them ─ */
    class InkBlob {
      constructor(x, y, color) {
        this.x = x + (Math.random() - 0.5) * 6;
        this.y = y;
        this.vx = (Math.random() - 0.5) * 0.5;
        this.vy = 0.1 + Math.random() * 0.3;
        this.r = 2.5 + Math.random() * 3.5;
        this.color = color;
        this.alpha = 0.55 + Math.random() * 0.35;
        this.trail = [];
        this.dead = false;
        this.phase = 'fall'; // fall | stick | slide | drip
        this.stickTimer = 0;
        this.slideDir = 0;
      }

      update() {
        this.trail.push({ x: this.x, y: this.y, r: this.r });
        if (this.trail.length > 35) this.trail.shift();

        const state = stateRef.current;

        switch (this.phase) {
          case 'fall': {
            this.vy += 0.03;
            this.vx += (Math.random() - 0.5) * 0.04;
            this.vx *= 0.98;
            this.vy = Math.min(this.vy, 4);
            this.x += this.vx;
            this.y += this.vy;

            /* Check letter collision */
            if (hitsLetter(this.x, this.y)) {
              /* Back up to surface */
              for (let i = 0; i < 8; i++) {
                if (!hitsLetter(this.x, this.y - 1)) break;
                this.y -= 1;
              }
              this.phase = 'stick';
              this.stickTimer = 8 + Math.floor(Math.random() * 25);
              this.vy = 0;
              this.vx = 0;
              /* Splat on impact */
              state.splats.push(new Splat(this.x, this.y, this.color, this.r));
            }
            break;
          }

          case 'stick': {
            /* Pause on the letter surface — building up like real paint */
            this.stickTimer--;
            this.r = Math.min(this.r + 0.04, 7); // grows while pooling
            if (this.stickTimer <= 0) {
              this.slideDir = findSlideDir(this.x, this.y);
              this.phase = 'slide';
            }
            break;
          }

          case 'slide': {
            /* Slide along the letter contour */
            const speed = 0.4 + Math.random() * 0.3;

            if (this.slideDir !== 0) {
              /* Horizontal slide along top/bottom edge */
              this.x += this.slideDir * speed;
              this.y += 0.15; // slight downward pull

              /* If we leave the letter area, start dripping */
              if (!hitsLetter(this.x, this.y + this.r + 2) &&
                  !hitsLetter(this.x + this.slideDir * 2, this.y)) {
                this.phase = 'drip';
                this.vy = 0.3;
                /* Leave splat at drip point */
                state.splats.push(new Splat(this.x, this.y, this.color, this.r * 0.8));
              }
            } else {
              /* Vertical slide down the side of a letter */
              this.y += speed * 1.2;
              this.x += (Math.random() - 0.5) * 0.3;

              /* If no letter below, start dripping */
              if (!hitsLetter(this.x, this.y + this.r + 2)) {
                /* Check if we can slide around the bottom of the letter */
                const leftFree  = !hitsLetter(this.x - 3, this.y);
                const rightFree = !hitsLetter(this.x + 3, this.y);
                if (leftFree || rightFree) {
                  this.phase = 'drip';
                  this.vy = 0.2;
                  state.splats.push(new Splat(this.x, this.y, this.color, this.r * 0.7));
                }
              }
              /* If we slide into solid letter, nudge sideways */
              if (hitsLetter(this.x, this.y)) {
                const goLeft  = !hitsLetter(this.x - 2, this.y);
                const goRight = !hitsLetter(this.x + 2, this.y);
                if (goLeft) this.x -= 1;
                else if (goRight) this.x += 1;
                else {
                  /* Stuck inside — drip out */
                  this.phase = 'drip';
                  this.vy = 0.5;
                }
              }
            }

            /* Leave trail splats while sliding */
            if (Math.random() < 0.08) {
              state.splats.push(new Splat(this.x, this.y, this.color, this.r * 0.4));
            }
            break;
          }

          case 'drip': {
            /* Free-falling again after leaving a letter */
            this.vy += 0.035;
            this.vx += (Math.random() - 0.5) * 0.04;
            this.vx *= 0.97;
            this.vy = Math.min(this.vy, 4.5);
            this.x += this.vx;
            this.y += this.vy;

            /* Can hit another letter below */
            if (hitsLetter(this.x, this.y)) {
              for (let i = 0; i < 6; i++) {
                if (!hitsLetter(this.x, this.y - 1)) break;
                this.y -= 1;
              }
              this.phase = 'stick';
              this.stickTimer = 5 + Math.floor(Math.random() * 15);
              this.vy = 0;
              this.vx = 0;
              state.splats.push(new Splat(this.x, this.y, this.color, this.r * 0.6));
            }
            break;
          }
        }

        if (this.y > canvas.height + 20 || this.x < -30 || this.x > canvas.width + 30) {
          this.dead = true;
        }
      }

      draw() {
        /* Trail */
        if (this.trail.length > 2) {
          ctx.save();
          ctx.lineCap = 'round';
          for (let i = 1; i < this.trail.length; i++) {
            const t = i / this.trail.length;
            ctx.globalAlpha = this.alpha * t * 0.3;
            ctx.strokeStyle = this.color;
            ctx.lineWidth = this.trail[i].r * t * 1.0;
            ctx.beginPath();
            ctx.moveTo(this.trail[i - 1].x, this.trail[i - 1].y);
            ctx.lineTo(this.trail[i].x, this.trail[i].y);
            ctx.stroke();
          }
          ctx.restore();
        }

        /* Blob body */
        ctx.save();
        ctx.globalAlpha = this.alpha;
        ctx.fillStyle = this.color;
        const stretch = (this.phase === 'fall' || this.phase === 'drip')
          ? Math.min(Math.abs(this.vy) * 0.4, 3.5) : 0;
        const squash = (this.phase === 'stick') ? 1.3 : 1;
        ctx.beginPath();
        ctx.ellipse(this.x, this.y, this.r * squash, this.r + stretch, 0, 0, Math.PI * 2);
        ctx.fill();

        /* Glossy highlight */
        ctx.globalAlpha = this.alpha * 0.2;
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.ellipse(this.x - this.r * 0.2, this.y - this.r * 0.25, this.r * 0.28, this.r * 0.18, -0.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    /* ── Thick stream — pours until it hits a letter ─────────── */
    class Stream {
      constructor(x, y, color) {
        this.color = color;
        this.pts = [{ x, y }];
        this.cx = x;
        this.cy = y;
        this.vy = 0.2;
        this.w = 3 + Math.random() * 2.5;
        this.alpha = 0.45;
        this.done = false;
      }

      update() {
        if (this.done) return;
        this.vy += 0.01;
        this.vy = Math.min(this.vy, 3);
        this.cx += (Math.random() - 0.5) * 0.3;
        this.cy += this.vy;
        this.pts.push({ x: this.cx, y: this.cy });

        if (hitsLetter(this.cx, this.cy)) {
          stateRef.current.splats.push(new Splat(this.cx, this.cy, this.color, this.w * 1.2));
          this.done = true;
        }
        if (this.pts.length > 300 || this.cy > canvas.height + 10) this.done = true;
      }

      draw() {
        if (this.pts.length < 2) return;
        ctx.save();
        ctx.strokeStyle = this.color;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        for (let i = 1; i < this.pts.length; i++) {
          const t = i / this.pts.length;
          ctx.lineWidth = this.w * (1 - t * 0.4);
          ctx.globalAlpha = this.alpha * (1 - t * 0.3);
          ctx.beginPath();
          ctx.moveTo(this.pts[i - 1].x, this.pts[i - 1].y);
          ctx.lineTo(this.pts[i].x, this.pts[i].y);
          ctx.stroke();
        }
        ctx.restore();
      }
    }

    const state = stateRef.current;
    state.blobs = [];
    state.streams = [];
    state.splats = [];
    let frame = 0;

    function tick() {
      rafRef.current = requestAnimationFrame(tick);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      frame++;

      const nozzles = getNozzles();
      const pouringNow = state.pouring;

      /* Spawn from active nozzles */
      nozzles.forEach((noz) => {
        if (!pouringNow[noz.id]) return;

        if (frame % 3 === 0) {
          state.blobs.push(new InkBlob(noz.x, noz.y, noz.color));
        }
        if (frame % 50 === 0) {
          state.streams.push(new Stream(noz.x, noz.y, noz.color));
        }

        /* Nozzle drip pulse */
        ctx.save();
        ctx.globalAlpha = 0.6;
        ctx.fillStyle = noz.color;
        const pulse = 2.5 + Math.sin(frame * 0.12) * 1;
        ctx.beginPath();
        ctx.arc(noz.x, noz.y, pulse, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      /* Draw splats (behind) */
      for (let i = state.splats.length - 1; i >= 0; i--) {
        state.splats[i].update();
        state.splats[i].draw();
        if (state.splats[i].dead) state.splats.splice(i, 1);
      }

      /* Streams */
      for (let i = state.streams.length - 1; i >= 0; i--) {
        state.streams[i].update();
        state.streams[i].draw();
        if (state.streams[i].done) state.streams.splice(i, 1);
      }

      /* Blobs */
      for (let i = state.blobs.length - 1; i >= 0; i--) {
        state.blobs[i].update();
        state.blobs[i].draw();
        if (state.blobs[i].dead) state.blobs.splice(i, 1);
      }
    }

    tick();

    return () => {
      cancelAnimationFrame(rafRef.current);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative overflow-hidden"
      style={{ background: 'var(--pp-bg)', minHeight: '600px' }}
    >
      <canvas
        ref={canvasRef}
        className="absolute inset-0 pointer-events-none"
        style={{ zIndex: 20 }}
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-20" style={{ zIndex: 10 }}>

        {/* ── CMYK Tubes — above logo ──────────────────────────── */}
        <div
          ref={tubesRowRef}
          className="flex justify-center gap-6 mb-6"
          style={{ zIndex: 30, position: 'relative' }}
        >
          {TUBES.map((tube) => (
            <button
              key={tube.id}
              onClick={() => togglePour(tube.id)}
              title={`${tube.label} — натисни щоб вилити фарбу`}
              style={{
                width: 44,
                height: 68,
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                padding: 0,
                position: 'relative',
                transition: 'transform 0.3s ease',
                transform: pouring[tube.id] ? 'rotate(160deg)' : 'rotate(0deg)',
                transformOrigin: '50% 30%',
              }}
            >
              <svg viewBox="0 0 44 68" fill="none" xmlns="http://www.w3.org/2000/svg"
                style={{ width: '100%', height: '100%' }}>
                <rect x="13" y="0" width="18" height="9" rx="2" fill="#999" />
                <rect x="15" y="1" width="4" height="7" rx="1" fill="rgba(255,255,255,0.2)" />
                <rect x="17" y="9" width="10" height="5" rx="1.5" fill="#777" />
                <rect x="6" y="14" width="32" height="48" rx="4" fill={tube.color}
                  stroke={tube.id === 'yellow' ? '#bbb' : 'none'} strokeWidth="1" />
                <circle cx="22" cy="38" r="10" fill="rgba(255,255,255,0.15)" />
                <text x="22" y="43" textAnchor="middle"
                  fill={tube.id === 'yellow' ? '#333' : '#fff'}
                  fontSize="16" fontWeight="bold" fontFamily="Arial, sans-serif">
                  {tube.label}
                </text>
                <rect x="10" y="18" width="5" height="26" rx="2.5" fill="rgba(255,255,255,0.2)" />
                <rect x="6" y="56" width="32" height="6" rx="2" fill="rgba(0,0,0,0.1)" />
              </svg>
            </button>
          ))}
        </div>

        {/* Logo */}
        <div className="flex justify-center mb-12">
          <svg
            ref={logoRef}
            viewBox="0 0 415 234"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            style={{ width: 'min(78vw, 660px)' }}
          >
            <path
              d="M9.81146 108.438L9.81146 87.5472C9.81146 87.3029 9.90085 87.0671 10.0627 86.8843L44.6864 47.7786C45.2965 47.0894 46.4351 47.521 46.4351 48.4415L46.4351 70.2286C46.4351 70.4768 46.3428 70.7162 46.1761 70.9001L11.5525 109.109C10.9382 109.787 9.81146 109.353 9.81146 108.438Z"
              fill="black" stroke="black" strokeWidth="2"
            />
            <path
              d="M75.125 67.75V48.6875H97.8125C101.5 48.6875 103.188 49 104.688 49.625C108.312 51.0625 111 54.0625 111 58.25C111 62.5625 108.188 65.4375 104.688 66.875C103.125 67.5 101.438 67.75 97.875 67.75H75.125ZM75.125 121V84.9375H100.312C107.938 84.9375 113.125 83.4375 117.375 80.75C124.75 76.125 129.438 68.0625 129.438 58.25C129.438 48.0625 124.75 40.125 117.5 35.625C113.188 32.875 107.938 31.4375 100.312 31.4375H56.4375V121H75.125ZM152.975 121V84.8125H169.85L191.037 121H212.537L189.787 82.9375L190.6 82.625C195.35 81 199.537 78.125 202.662 73.5625C205.6 69.3125 207.225 64.0625 207.225 58.25C207.225 48 202.537 40.0625 195.287 35.625C190.975 32.875 185.725 31.4375 178.1 31.4375H134.287V121H152.975ZM152.975 67.6875V48.6875H175.6C179.287 48.6875 180.975 48.9375 182.475 49.625C186.1 51.0625 188.787 54.0625 188.787 58.25C188.787 62.5 185.975 65.375 182.475 66.8125C180.912 67.5 179.225 67.6875 175.662 67.6875H152.975ZM216.012 121H234.762V31.375H216.012V121ZM263.925 121V64.3125L317.113 121H327.3V31.375H308.613V88.125L255.425 31.375H245.238V121H263.925ZM333.212 31.375V48.6875H362.65V121H381.4V48.6875H410.9V31.375H333.212Z"
              fill="black"
            />
            <path
              d="M27.125 156.75V137.688H49.8125C53.5 137.688 55.1875 138 56.6875 138.625C60.3125 140.062 63 143.062 63 147.25C63 151.562 60.1875 154.438 56.6875 155.875C55.125 156.5 53.4375 156.75 49.875 156.75H27.125ZM27.125 210V173.938H52.3125C59.9375 173.938 65.125 172.438 69.375 169.75C76.75 165.125 81.4375 157.062 81.4375 147.25C81.4375 137.062 76.75 129.125 69.5 124.625C65.1875 121.875 59.9375 120.438 52.3125 120.438H8.4375V210H27.125ZM86.2875 120.375V210H149.35V192.75H105.037V169.438H138.85V152.375H105.037V137.625H149.35V120.375H86.2875ZM218.7 210H238.137L202.637 120.438H184.137L148.575 210H168.012L173.512 195.062H213.075L218.7 210ZM193.387 142.25L206.637 178.125H179.95L193.387 142.25ZM285.488 120.375L258.988 151.062V120.375H240.238V210H258.988V176L267.425 166.625L295.738 210H317.925L279.925 152.688L309.05 120.375H285.488ZM312.4 194.5C324.837 205.625 338.65 210 350.587 210C369.837 210 384.775 198.375 384.775 182.562C384.775 162.25 366.525 157.188 351.462 154.688C338.775 152.562 331.4 150.875 331.4 145C331.4 139.625 338.337 137.25 344.9 137.25C352.962 137.25 361.65 140.25 367.587 145.25L378.212 131.938C368.275 124.125 356.462 120.312 345.15 120.312C324.712 120.312 313.275 132 313.275 146.688C313.275 161.062 325.275 167.312 340.275 170.438C353.462 173.188 366.4 174.25 366.4 182.625C366.4 189.5 357.9 192.625 350.275 192.625C340.462 192.625 331.087 187.875 323.65 181.062L312.4 194.5Z"
              fill="black"
            />
          </svg>
        </div>

        {/* Text + buttons */}
        <div className="text-center max-w-xl mx-auto">
          <p className="text-lg md:text-xl text-[var(--pp-grey)] mb-8">
            Широкоформатний друк, поліграфія та сувенірна продукція.<br />
            Від візиток до банерів — все в одному місці.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link
              href="/calculator"
              className="bg-[var(--pp-green)] text-white px-8 py-3 text-sm font-medium hover:opacity-90 transition-opacity"
            >
              Розрахувати вартість
            </Link>
            <Link
              href="/about"
              className="border border-[var(--pp-grey)] text-[var(--pp-grey)] px-8 py-3 text-sm font-medium hover:border-[var(--pp-green)] hover:text-[var(--pp-green)] transition-colors"
            >
              Про нас
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
