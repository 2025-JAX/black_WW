export function initSpatialExperience() {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  initIntroSequence(prefersReduced);
  if (!prefersReduced) {
    initThreeAtmosphere();
    initScrollChoreography();
  }
}

function initIntroSequence(prefersReduced) {
  const overlay = document.getElementById('intro-overlay');
  const skipBtn = document.getElementById('skip-intro-btn');
  const light = document.querySelector('.intro-silver-light');
  const logoWrap = document.querySelector('.intro-logo-wrap');

  if (!overlay) return;

  const finishIntro = () => {
    overlay.classList.add('is-hidden');
  };

  if (skipBtn) {
    skipBtn.addEventListener('click', finishIntro);
  }

  if (prefersReduced || typeof gsap === 'undefined') {
    setTimeout(finishIntro, 400);
    return;
  }

  const tl = gsap.timeline({
    onComplete: finishIntro,
  });

  tl.to(light, {
    opacity: 1,
    scale: 1.4,
    duration: 0.9,
    ease: 'power2.out',
  })
    .to(
      logoWrap,
      {
        opacity: 1,
        scale: 1,
        z: 0,
        duration: 1.1,
        ease: 'power3.out',
      },
      '-=0.5'
    )
    .to(logoWrap, {
      scale: 2.2,
      z: 350,
      opacity: 0,
      duration: 0.85,
      delay: 0.55,
      ease: 'power3.in',
    })
    .to(
      light,
      {
        opacity: 0,
        scale: 3,
        duration: 0.7,
      },
      '<'
    );
}

function initThreeAtmosphere() {
  if (typeof THREE === 'undefined') return;
  const canvas = document.getElementById('spatial-bg-canvas');
  if (!canvas) return;

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
  renderer.setSize(window.innerWidth, window.innerHeight);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(
    60,
    window.innerWidth / window.innerHeight,
    0.1,
    1000
  );
  camera.position.z = 5;

  const count = window.innerWidth < 768 ? 140 : 320;
  const geometry = new THREE.BufferGeometry();
  const positions = new Float32Array(count * 3);

  for (let i = 0; i < count; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 18;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 14;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 12;
  }

  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const material = new THREE.PointsMaterial({
    color: 0xc8ccd4,
    size: 0.035,
    transparent: true,
    opacity: 0.45,
  });

  const particles = new THREE.Points(geometry, material);
  scene.add(particles);

  let scrollY = window.scrollY;
  window.addEventListener(
    'scroll',
    () => {
      scrollY = window.scrollY;
    },
    { passive: true }
  );

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  function animate() {
    requestAnimationFrame(animate);
    particles.rotation.y += 0.0006;
    particles.rotation.x = scrollY * 0.00018;
    camera.position.z = 5 - Math.sin(scrollY * 0.0008) * 1.1;
    renderer.render(scene, camera);
  }
  animate();
}

function initScrollChoreography() {
  if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;
  gsap.registerPlugin(ScrollTrigger);

  // Scene 3: Dimensional Transition Panels
  gsap.utils.toArray('.arch-panel').forEach((panel, i) => {
    const dir = i === 0 ? -1 : i === 2 ? 1 : 0;
    gsap.fromTo(
      panel,
      {
        rotateY: dir * 18,
        y: 80 + i * 30,
        opacity: 0.35,
      },
      {
        rotateY: dir * -8,
        y: -40,
        opacity: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: '.scene-dimensional',
          start: 'top bottom',
          end: 'bottom top',
          scrub: true,
        },
      }
    );
  });

  // Scene 4: Fashion Tunnel Depth
  gsap.utils.toArray('.tunnel-frame').forEach((frame, i) => {
    const depth = (i % 2 === 0 ? 1 : -1) * 60;
    gsap.fromTo(
      frame,
      { y: 90, scale: 0.9, rotateX: 6 },
      {
        y: depth,
        scale: 1.04,
        rotateX: -4,
        ease: 'none',
        scrollTrigger: {
          trigger: '.scene-tunnel',
          start: 'top bottom',
          end: 'bottom top',
          scrub: true,
        },
      }
    );
  });

  // Scene 7: Collection Transformation Satellites
  gsap.utils.toArray('.detail-satellite').forEach((sat, i) => {
    gsap.to(sat, {
      y: i % 2 === 0 ? -28 : 28,
      ease: 'none',
      scrollTrigger: {
        trigger: '.scene-transformation',
        start: 'top bottom',
        end: 'bottom top',
        scrub: true,
      },
    });
  });
}
