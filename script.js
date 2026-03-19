// API Configuration
const API_TOKEN = '2e6dccdcb4e9369fbb867676b8b9c93f';
const API_BASE = 'https://api.aviationstack.com/v1';

// DOM Elements
const loginBtn = document.getElementById('login-btn');
const logoutBtn = document.getElementById('logout-btn');
const profilePic = document.getElementById('profile-pic');
const welcomeGuest = document.getElementById('welcome-guest');
const searchForm = document.getElementById('flight-search-form');
const originInput = document.getElementById('origin');
const destinationInput = document.getElementById('destination');
const flightDateInput = document.getElementById('flight-date');
const returnDateInput = document.getElementById('return-date');
const passengersSelect = document.getElementById('passengers');
const tabBtns = document.querySelectorAll('.tab-btn');
const returnDateGroup = document.querySelector('.return-date');
const resultsSection = document.getElementById('results-section');
const resultsDiv = document.getElementById('results');
const loadingDiv = document.getElementById('loading');
const errorDiv = document.getElementById('error');

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    checkLoginStatus();
    flightDateInput.valueAsDate = new Date(new Date().getTime() + 24*60*60*1000);
    
    // Tab functionality
    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            tabBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            if (btn.dataset.type === 'roundtrip') {
                returnDateGroup.style.display = 'block';
            } else {
                returnDateGroup.style.display = 'none';
            }
        });
    });
    
    searchForm.addEventListener('submit', handleSearch);
    loginBtn.addEventListener('click', signInWithGoogle);
    logoutBtn.addEventListener('click', logout);
    
    initParticles();
});

// Google Sign-In
function initGoogleSignIn() {
    window.google.accounts.id.initialize({
        client_id: '106211307871-cfrcf6r44vh5j05osno6k8u1jtph8cvl.apps.googleusercontent.com',
        callback: handleGoogleSignIn
    });
}

function signInWithGoogle() {
    window.google.accounts.id.prompt();
}

function handleGoogleSignIn(response) {
    try {
        const payload = JSON.parse(atob(response.credential.split('.')[1]));
        localStorage.setItem('user', JSON.stringify({
            email: payload.email,
            name: payload.name,
            picture: payload.picture
        }));
        checkLoginStatus();
    } catch (e) {
        console.error('Google sign-in error', e);
    }
}

function checkLoginStatus() {
    const user = localStorage.getItem('user');
    if (user) {
        const userData = JSON.parse(user);
        welcomeGuest.textContent = `Bonjour, ${userData.name}`;
        profilePic.src = userData.picture;
        profilePic.style.display = 'inline-block';
        loginBtn.style.display = 'none';
        logoutBtn.style.display = 'inline-block';
        welcomeGuest.style.display = 'inline';
    }
}

function logout() {
    localStorage.removeItem('user');
    if (window.google?.accounts?.id) {
        window.google.accounts.id.disableAutoSelect();
    }
    checkLoginStatus();
}

async function handleSearch(e) {
    e.preventDefault();
    const origin = originInput.value.toUpperCase().trim();
    const destination = destinationInput.value.toUpperCase().trim();
    const flightDate = flightDateInput.value;
    
    if (!origin || !destination || !flightDate) {
        showError('Veuillez remplir tous les champs obligatoires');
        return;
    }
    
    showLoading();
    
    try {
        let url = `${API_BASE}/flights?access_key=${API_TOKEN}&dep_iata=${origin}&arr_iata=${destination}&flight_date=${flightDate}`;
        const response = await fetch(url);
        const data = await response.json();
        
        if (data.error) throw new Error(data.error.info);
        
        displayResults(data.data || []);
        resultsSection.style.display = 'block';
    } catch (err) {
        showError(`Erreur: ${err.message}. Vérifiez les codes aéroports et la date.`);
    } finally {
        hideLoading();
    }
}

function showLoading() {
    loadingDiv.style.display = 'block';
    resultsDiv.innerHTML = '';
    errorDiv.style.display = 'none';
}

function hideLoading() {
    loadingDiv.style.display = 'none';
}

function showError(message) {
    errorDiv.textContent = message;
    errorDiv.style.display = 'block';
}

function displayResults(flights) {
    if (flights.length === 0) {
        resultsDiv.innerHTML = '<p>Aucun vol trouvé. Essayez d\'autres aéroports/date.</p>';
        return;
    }
    
    resultsDiv.innerHTML = flights.map(flight => {
        const dep = flight.departure?.scheduled || 'N/A';
        const arr = flight.arrival?.scheduled || 'N/A';
        const airline = flight.airline?.name || 'Non spécifié';
        const flightNum = flight.flight?.iata || 'N/A';
        
        return `
            <div class="flight-card">
                <div>
                    <h3>${airline} ${flightNum}</h3>
                    <p><strong>Départ:</strong> ${flight.departure?.airport || 'N/A'} (${dep})</p>
                    <p><strong>Arrivée:</strong> ${flight.arrival?.airport || 'N/A'} (${arr})</p>
                    <p><strong>Statut:</strong> ${flight.flight_status || 'Programmé'}</p>
                </div>
                <button class="select-btn">Sélectionner</button>
            </div>
        `;
    }).join('');
}

function initParticles() {
    const canvas = document.getElementById('particles-canvas');
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    
    canvas.style.position = 'fixed';
    canvas.style.top = '0';
    canvas.style.left = '0';
    canvas.style.zIndex = '-1';
    
    const clouds = [];
    for (let i = 0; i < 15; i++) {
        clouds.push({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height * 0.3,
            vx: -(Math.random() * 0.3 + 0.1),
            opacity: Math.random() * 0.5 + 0.3,
            size: Math.random() * 40 + 20
        });
    }
    
    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        clouds.forEach(cloud => {
            ctx.save();
            ctx.globalAlpha = cloud.opacity;
            ctx.fillStyle = 'white';
            ctx.beginPath();
            ctx.arc(cloud.x, cloud.y, cloud.size, 0, Math.PI * 2);
            ctx.arc(cloud.x + cloud.size * 0.3, cloud.y, cloud.size * 0.7, 0, Math.PI * 2);
            ctx.arc(cloud.x - cloud.size * 0.3, cloud.y, cloud.size * 0.8, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
            
            cloud.x += cloud.vx;
            if (cloud.x + cloud.size < 0) cloud.x = canvas.width;
        });
        
        requestAnimationFrame(animate);
    }
    animate();
    
    window.addEventListener('resize', () => {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    });
}
