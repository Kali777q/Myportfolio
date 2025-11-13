(function () {
  // --- Matrix background effect (Existing) ---
  function createMatrixBackground() {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const container = document.getElementById('matrix-bg');
    
    if (!container) return;
    
    container.appendChild(canvas);
    
    let width = window.innerWidth;
    let height = window.innerHeight;
    
    canvas.width = width;
    canvas.height = height;
    
    const chars = "01アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン";
    const charArray = chars.split("");
    const fontSize = 14;
    const columns = width / fontSize;
    const drops = [];
    
    for (let x = 0; x < columns; x++) {
      drops[x] = 1;
    }
    
    function draw() {
      ctx.fillStyle = "rgba(11, 15, 20, 0.04)";
      ctx.fillRect(0, 0, width, height);
      
      ctx.fillStyle = "#00e5ff";
      ctx.font = `${fontSize}px 'Share Tech Mono', monospace`;
      
      for (let i = 0; i < drops.length; i++) {
        const text = charArray[Math.floor(Math.random() * charArray.length)];
        ctx.fillText(text, i * fontSize, drops[i] * fontSize);
        
        if (drops[i] * fontSize > height && Math.random() > 0.975) {
          drops[i] = 0;
        }
        
        drops[i]++;
      }
    }
    
    function updateSize() {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width;
      canvas.height = height;
    }
    
    window.addEventListener('resize', updateSize);
    setInterval(draw, 33);
  }
  
  // Initialize matrix background
  createMatrixBackground();

  // --- NEW: Particle Network Background Effect for Hero ---
  function createParticleNetwork() {
    const canvas = document.getElementById('particle-network-bg');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const heroSection = document.getElementById('hero');
    let W, H;
    const particles = [];
    const particleCount = 60;
    const lineDistance = 120; // Max distance for lines

    function setCanvasSize() {
      if (heroSection) {
        const rect = heroSection.getBoundingClientRect();
        W = canvas.width = rect.width;
        H = canvas.height = rect.height;
      }
    }
    
    class Particle {
      constructor() {
        this.x = Math.random() * W;
        this.y = Math.random() * H;
        this.vx = (Math.random() - 0.5) * 0.5;
        this.vy = (Math.random() - 0.5) * 0.5;
        this.radius = 1 + Math.random();
        this.color = '#00e5ff'; // Primary color
      }

      move() {
        this.x += this.vx;
        this.y += this.vy;

        if (this.x < 0 || this.x > W) this.vx *= -1;
        if (this.y < 0 || this.y > H) this.vy *= -1;
      }

      draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fillStyle = this.color;
        ctx.shadowColor = this.color;
        ctx.shadowBlur = 5;
        ctx.fill();
      }
    }

    function initParticles() {
      particles.length = 0; // Clear existing
      for (let i = 0; i < particleCount; i++) {
        particles.push(new Particle());
      }
    }

    function drawLines() {
      for (let i = 0; i < particleCount; i++) {
        for (let j = i + 1; j < particleCount; j++) {
          const p1 = particles[i];
          const p2 = particles[j];

          const dist = Math.hypot(p1.x - p2.x, p1.y - p2.y);
          if (dist < lineDistance) {
            const alpha = 1 - (dist / lineDistance);
            ctx.beginPath();
            ctx.strokeStyle = `rgba(0, 229, 255, ${alpha * 0.4})`;
            ctx.lineWidth = 0.5;
            ctx.moveTo(p1.x, p1.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.stroke();
          }
        }
      }
    }

    function animate() {
      if (!canvas.isConnected) return; // Stop if element is removed
      
      // Clear canvas with transparency for trail effect
      ctx.clearRect(0, 0, W, H); 
      // Re-fill with dark overlay for smoother blending (optional, but good for neon look)
      ctx.fillStyle = 'rgba(11, 15, 20, 0.0)';
      ctx.fillRect(0, 0, W, H);

      drawLines();
      
      for (const p of particles) {
        p.move();
        p.draw();
      }

      requestAnimationFrame(animate);
    }
    
    // Initialization
    setCanvasSize();
    initParticles();
    window.addEventListener('resize', () => {
        setCanvasSize();
        initParticles();
    });
    
    // Ensure initial position is correct before first render
    if (heroSection) {
        // Observer to ensure particles redraw when hero is visible/resized
        const observer = new ResizeObserver(setCanvasSize);
        observer.observe(heroSection);
    }

    // Start animation loop
    animate();
  }
  
  // Initialize particle network
  createParticleNetwork();

  // --- Smooth scroll (enhanced for older browsers) (Existing) ---
  const links = document.querySelectorAll('a[href^="#"]');
  const header = document.querySelector('.site-header');

  function smoothScrollTo(target) {
    const el = document.querySelector(target);
    if (!el) return;
    const headerOffset = header?.offsetHeight || 0;
    const elementPosition = el.getBoundingClientRect().top + window.pageYOffset;
    const offsetPosition = elementPosition - headerOffset - 8;

    window.scrollTo({
      top: Math.max(offsetPosition, 0),
      behavior: 'smooth'
    });
  }

  links.forEach((link) => {
    link.addEventListener('click', (e) => {
      const href = link.getAttribute('href');
      if (href && href.startsWith('#') && href.length > 1) {
        e.preventDefault();
        smoothScrollTo(href);
        history.pushState(null, '', href);
        // Close mobile nav if open
        const nav = document.querySelector('#primary-nav');
        const toggle = document.querySelector('.nav-toggle');
        if (nav && toggle) {
            nav.classList.remove('open');
            toggle.setAttribute('aria-expanded', 'false');
        }
      }
    });
  });

  // Mobile nav toggle (Existing)
  const toggle = document.querySelector('.nav-toggle');
  const nav = document.querySelector('#primary-nav');
  if (toggle && nav) {
    toggle.addEventListener('click', () => {
      const isOpen = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(isOpen));
    });
  }

  // Active section highlighting (Existing)
  const sections = document.querySelectorAll('main .section[id]');
  const navLinks = document.querySelectorAll('.nav a');

  const obs = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        const id = entry.target.getAttribute('id');
        const link = document.querySelector(`.nav a[href="#${id}"]`);
        if (!link) return;
        if (entry.isIntersecting) {
          navLinks.forEach((a) => a.classList.remove('is-active'));
          link.classList.add('is-active');
        }
      });
    },
    { rootMargin: '-40% 0px -55% 0px', threshold: 0 }
  );

  sections.forEach((s) => obs.observe(s));

  // Pointer glow in hero (Existing)
  const hero = document.querySelector('.hero-visual');
  if (hero) {
    hero.addEventListener('pointermove', (e) => {
      const rect = hero.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;
      hero.style.setProperty('--mx', `${x}%`);
      hero.style.setProperty('--my', `${y}%`);
    });
  }

  // Card tilt effect (Existing)
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!prefersReduced) {
    const cards = document.querySelectorAll('.card');
    cards.forEach((card) => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const dx = (e.clientX - cx) / (rect.width / 2);
        const dy = (e.clientY - cy) / (rect.height / 2);
        const rotX = (-dy * 6).toFixed(2);
        const rotY = (dx * 6).toFixed(2);
        card.style.transform = `rotateX(${rotX}deg) rotateY(${rotY}deg) translateY(-5px)`;
      });
      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
      });
    });
  }

  // Footer year (Existing)
  const yearEl = document.getElementById('year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  // Terminal typing effect for hero (Existing)
  const terminalCommand = document.querySelector('.terminal-command');
  if (terminalCommand) {
    const commands = ['whoami', 'status --security', 'access --portfolio', 'connect --contact'];
    let commandIndex = 0;
    let charIndex = 0;
    let isDeleting = false;
    let isPaused = false;
    
    function type() {
      if (isPaused) return;
      
      const currentCommand = commands[commandIndex];
      
      if (isDeleting) {
        terminalCommand.textContent = currentCommand.substring(0, charIndex - 1);
        charIndex--;
      } else {
        terminalCommand.textContent = currentCommand.substring(0, charIndex + 1);
        charIndex++;
      }
      
      if (!isDeleting && charIndex === currentCommand.length) {
        isPaused = true;
        setTimeout(() => {
          isPaused = false;
          isDeleting = true;
          setTimeout(type, 100);
        }, 2000);
        return;
      }
      
      if (isDeleting && charIndex === 0) {
        isDeleting = false;
        commandIndex = (commandIndex + 1) % commands.length;
      }
      
      setTimeout(type, isDeleting ? 50 : 100);
    }
    
    // Start typing effect after a short delay
    setTimeout(type, 1000);
  }
  
  // --- NEW: Text Scramble Effect Initialization ---
  const taglineEl = document.getElementById('scramble-tagline');
  if (taglineEl && window.TextIlluminator) {
      const phrases = [
          '𝕮𝖞𝖇𝖊𝖗𝕾𝖊𝖈 𝕯𝖊𝖛. 🛠️ 𝕭𝖚𝖎𝖑𝖉𝖎𝖓𝖌 𝖉𝖊𝖋𝖊𝖓𝖘𝖊.',
          '𝕬𝖗𝖈𝖍𝖎𝖙𝖊𝖈𝖙𝖚𝖗𝖊. 🔐 𝕳𝖆𝖗𝖉𝖊𝖓𝖎𝖓𝖌 𝖘𝖞𝖘𝖙𝖊𝖒𝖘.',
          '𝕽𝖊𝖛𝖊𝖗𝖘𝖊 𝕰𝖓𝖌𝖎𝖓𝖊𝖊𝖗. 🔍 𝕯𝖊𝖈𝖔𝖓𝖘𝖙𝖗𝖚𝖈𝖙𝖎𝖔𝖓.',
          '𝕰𝖙𝖍𝖎𝖈𝖆𝖑 𝕳𝖆𝖈𝖐𝖎𝖓𝖌 𝖜𝖎𝖙𝖍 𝕻𝖍𝖆𝖓𝖙𝖔𝖒𝕾𝖊𝖈.'
      ];
      
      const fx = new window.TextIlluminator(taglineEl, {
          effect: 'scramble',
          duration: 3000,
          scrambleInterval: 100,
          characters: '0123456789!@#$%^&*()_+-=[]{};:|,.<>/?~`'
      });
      
      let currentPhrase = 0;
      
      function scrambleText() {
          currentPhrase = (currentPhrase + 1) % phrases.length;
          fx.setText(phrases[currentPhrase]).then(() => {
              // Wait for a few seconds before scrambling again
              setTimeout(scrambleText, 4000); 
          });
      }
      
      // Initial text set (starting with the original HTML content)
      fx.setText(taglineEl.textContent).then(() => {
          setTimeout(scrambleText, 3000); // Start the loop after initial display
      });
  }

})();