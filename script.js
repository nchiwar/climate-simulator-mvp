// Register Service Worker
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js').then(() => console.log('SW registered')).catch(err => console.error('SW error', err));
}

// Dark Mode Toggle
const darkToggle = document.getElementById('dark-toggle');
if (darkToggle) {
  darkToggle.addEventListener('click', () => document.body.classList.toggle('dark'));
}

// Mock API Fetch
async function fetchData() {
  return fetch('data.json').then(res => res.json());
}

// Footprint Calculation
function calculateFootprint(inputs) {
  const { factors } = fetchData();
  return inputs.travel * factors.travel + inputs.diet * factors.diet + inputs.energy * factors.energy;
}

// Ripple Effect
document.addEventListener('click', (e) => {
  if (e.target.classList.contains('ripple')) {
    const ripple = document.createElement('span');
    ripple.className = 'ripple-effect';
    e.target.appendChild(ripple);
    setTimeout(() => ripple.remove(), 600);
  }
});

// Page-Specific Init
document.addEventListener('DOMContentLoaded', async () => {
  const data = await fetchData();
  const page = window.location.pathname;

  if (page.includes('index.html') || page === '/') {
    const form = document.getElementById('input-form');
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const inputs = {
        travel: parseFloat(document.getElementById('travel').value) || 0,
        diet: parseFloat(document.getElementById('diet').value) || 0,
        energy: parseFloat(document.getElementById('energy').value) || 0
      };
      localStorage.setItem('inputs', JSON.stringify(inputs));
      window.location.href = 'simulator.html';
    });
    // Voice Mock
    const voiceInput = document.getElementById('voice-input');
    voiceInput.addEventListener('input', (e) => {
      // Parse mock voice (e.g., '20 km travel' -> set travel to 20)
      const text = e.target.value.toLowerCase();
      if (text.includes('km travel')) document.getElementById('travel').value = parseFloat(text) || 0;
      // Add for other fields
    });
  } else if (page.includes('simulator.html')) {
    const inputs = JSON.parse(localStorage.getItem('inputs')) || {};
    console.log('Inputs:', inputs);
    // 3D Globe with Three.js - Unique interaction
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer({ canvas: document.getElementById('globe-canvas') });
    renderer.setSize(window.innerWidth * 0.8, 400);
    const geometry = new THREE.SphereGeometry(5, 32, 32);
    const material = new THREE.MeshBasicMaterial({ color: 0x009688, wireframe: true });
    const globe = new THREE.Mesh(geometry, material);
    scene.add(globe);
    camera.position.z = 10;
    const controls = new THREE.OrbitControls(camera, renderer.domElement); // Unique zoom/rotate
    function animate() {
      requestAnimationFrame(animate);
      globe.rotation.y += 0.01;
      renderer.render(scene, camera);
    }
    animate();
    // Scenario Builder - Drag-and-drop
    const builder = document.getElementById('scenario-builder');
    data.scenarios.forEach(sc => {
      const item = document.createElement('div');
      item.className = 'scenario-item';
      item.draggable = true;
      item.innerHTML = `<img src="${sc.icon}" alt="${sc.name}"> ${sc.name}`;
      item.addEventListener('dragstart', (e) => e.dataTransfer.setData('text', sc.id));
      builder.appendChild(item);
    });
    builder.addEventListener('dragover', (e) => e.preventDefault());
    builder.addEventListener('drop', (e) => {
      const id = e.dataTransfer.getData('text');
      const sc = data.scenarios.find(s => s.id == id);
      if (sc) {
        const dropped = document.createElement('div');
        dropped.className = 'scenario-item dropped';
        dropped.innerHTML = `<img src="${sc.icon}" alt="${sc.name}"> ${sc.name} (Alt Emission: ${sc.altEmission})`;
        builder.appendChild(dropped);
      }
    });
    document.getElementById('run-simulation').addEventListener('click', () => {
      const footprint = calculateFootprint(inputs);
      localStorage.setItem('footprint', footprint);
      window.location.href = 'results.html';
    });
  } else if (page.includes('results.html')) {
    const footprint = parseFloat(localStorage.getItem('footprint')) || 0;
    const ctx = document.getElementById('impact-chart').getContext('2d');
    new Chart(ctx, {
      type: 'bar',
      data: {
        labels: ['Your Footprint', 'Global Average'],
        datasets: [{ label: 'CO2 (kg)', data: [footprint, 100], backgroundColor: ['#009688', '#795548'] }]
      },
      options: { animations: { tension: { duration: 1000, easing: 'easeOutBounce' } } } // Unique animation
    });
    const offsets = document.getElementById('offset-recommendations');
    data.offsets.forEach(off => {
      const item = document.createElement('div');
      item.className = 'offset-item';
      item.innerHTML = `<img src="${off.icon}" alt="${off.name}"> <div><h4>${off.name}</h4><p>${off.description} (Impact: ${off.impact} kg)</p></div><span class="badge">New!</span>`;
      offsets.appendChild(item);
    });
    document.getElementById('save-results').addEventListener('click', () => {
      const saved = JSON.parse(localStorage.getItem('savedSims')) || [];
      saved.push({ date: new Date().toLocaleDateString(), footprint });
      localStorage.setItem('savedSims', JSON.stringify(saved));
      alert('Saved! Check Profile.');
    });
  } else if (page.includes('profile.html')) {
    const saved = JSON.parse(localStorage.getItem('savedSims')) || [];
    const list = document.getElementById('saved-simulations');
    saved.forEach(s => {
      const item = document.createElement('div');
      item.className = 'offset-item';
      item.innerHTML = `<h4>${s.date}</h4><p>Footprint: ${s.footprint} kg</p>`;
      list.appendChild(item);
    });
    const badges = document.getElementById('badges');
    if (saved.length > 0) {
      const badge = document.createElement('div');
      badge.className = 'badge';
      badge.textContent = saved.length > 5 ? 'Eco Master' : 'Eco Starter';
      badges.appendChild(badge);
    }
  }

  // Offline Notification
  window.addEventListener('offline', () => alert('Offline mode activated - using cached data.'));
});