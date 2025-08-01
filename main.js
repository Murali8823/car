/*
    - @author      subha
    - @email       subha@subha.com
    - @link        https://www.subha.com
    - @copyright   2024 subha
*/

document.addEventListener('DOMContentLoaded', () => {
    // Basic setup
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setClearColor(0x000000, 0); // Transparent background
    renderer.shadowMap.enabled = true;
    document.getElementById('scene-container').appendChild(renderer.domElement);

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.7);
    scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.9);
    directionalLight.position.set(5, 10, 7.5);
    directionalLight.castShadow = true;
    scene.add(directionalLight);

    // Ground with reflection
    const groundGeometry = new THREE.PlaneGeometry(20, 20);
    const groundMaterial = new THREE.ShadowMaterial({ opacity: 0.4 });
    const ground = new THREE.Mesh(groundGeometry, groundMaterial);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.8;
    ground.receiveShadow = true;
    scene.add(ground);

    // Controls
    const controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.minDistance = 2;
    controls.maxDistance = 15;
    controls.target.set(0, 0, 0);

    // GLTF Loader
    const loader = new THREE.GLTFLoader();
    let model;
    loader.load('honda_nsx_type_r_hill_climb_concept/scene.gltf', (gltf) => {
        model = gltf.scene;
        model.scale.set(1, 1, 1);
        model.position.y = -0.8;
        model.traverse(node => {
            if (node.isMesh) {
                node.castShadow = true;
            }
        });
        scene.add(model);
    }, undefined, (error) => {
        console.error('An error happened while loading the model:', error);
    });

    camera.position.set(0, 2, 5);
    controls.update();

    // Accelerator
    const accelerator = document.getElementById('accelerator-handle');
    const acceleratorZone = document.getElementById('accelerator-zone');
    const exhaustSound = new Audio('mgb-at-exhaust-start-drive-shift-24452.mp3');
    exhaustSound.loop = true;

    let isDragging = false;
    let startY = 0;
    let acceleratorValue = 0;

    // Audio smoothing variables
    let targetVolume = 0;
    let currentVolume = 0;
    let targetPlaybackRate = 1;
    let currentPlaybackRate = 1;

    const startDrag = (e) => {
        isDragging = true;
        startY = e.clientY || e.touches[0].clientY;
        if (exhaustSound.paused) {
            exhaustSound.play();
        }
    };

    const drag = (e) => {
        if (!isDragging) return;
        const currentY = e.clientY || e.touches[0].clientY;
        const deltaY = startY - currentY;
        const zoneHeight = acceleratorZone.clientHeight;
        acceleratorValue = Math.max(0, Math.min(1, deltaY / (zoneHeight * 0.8)));

        accelerator.style.bottom = `${5 + acceleratorValue * (zoneHeight - accelerator.clientHeight - 10)}px`;

        targetVolume = acceleratorValue;
        targetPlaybackRate = 1 + acceleratorValue * 1.5;

        if (model && acceleratorValue > 0.1) {
            const vibration = Math.sin(Date.now() * 0.1) * 0.005 * acceleratorValue;
            model.position.x = vibration;
            model.position.z = -vibration;
        }
    };

    const endDrag = () => {
        isDragging = false;
        acceleratorValue = 0;
        accelerator.style.bottom = '5px';
        targetVolume = 0;
        targetPlaybackRate = 1;
    };

    accelerator.addEventListener('mousedown', startDrag);
    window.addEventListener('mousemove', drag);
    window.addEventListener('mouseup', endDrag);

    accelerator.addEventListener('touchstart', startDrag);
    window.addEventListener('touchmove', drag);
    window.addEventListener('touchend', endDrag);

    // Reset View
    document.getElementById('reset-view').addEventListener('click', () => {
        controls.reset();
        camera.position.set(0, 2, 5);
    });

    // Animation loop
    function animate() {
        requestAnimationFrame(animate);

        // --- Audio Smoothing ---
        const easing = 0.05;
        // Approach the target values gradually
        currentVolume += (targetVolume - currentVolume) * easing;
        currentPlaybackRate += (targetPlaybackRate - currentPlaybackRate) * easing;

        // Apply the smoothed values to the audio element
        exhaustSound.volume = Math.max(0, Math.min(1, currentVolume)); // Clamp volume
        exhaustSound.playbackRate = Math.max(0.5, currentPlaybackRate); // Clamp playback rate

        // If the sound has faded out, pause it to save resources
        if (!isDragging && currentVolume < 0.01) {
            exhaustSound.pause();
            currentVolume = 0; // Reset for next time
        }
        controls.update();
        renderer.render(scene, camera);
    };

    animate();

    // Handle window resize
    window.addEventListener('resize', () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    });

    // Smooth scrolling for navigation
    document.querySelectorAll('nav a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            document.querySelector(this.getAttribute('href')).scrollIntoView({
                behavior: 'smooth'
            });
        });
    });

    // Booking form submission
    const bookingForm = document.getElementById('booking-form');
    const formStatus = document.getElementById('form-status');

    bookingForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = bookingForm.querySelector('input[name="name"]').value;
        
        formStatus.textContent = `Thank you, ${name}! Your test drive request has been received. We will contact you shortly.`;
        formStatus.style.color = '#4a90e2';

        bookingForm.reset();
    });
});
