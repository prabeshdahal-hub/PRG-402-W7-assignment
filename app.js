// ----------------------------------------------------
// Firebase configuration — Dahal House project
// ----------------------------------------------------
const firebaseConfig = {
  apiKey: "AIzaSyBv26VvUt-tHUJmjYL18vLRtBUuzFGs_xE",
  authDomain: "dahal-house.firebaseapp.com",
  databaseURL: "https://dahal-house-default-rtdb.firebaseio.com",
  projectId: "dahal-house",
  storageBucket: "dahal-house.appspot.com",
  messagingSenderId: "213968041747",
  appId: "1:213968041747:web:873a25e707fa2ff5998ce6",
  measurementId: "G-BJCTVBKKB5"
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);
const db = firebase.database();

// ----------------------------------------------------
// DOM elements
// ----------------------------------------------------
const loadingScreen = document.getElementById('loadingScreen');
const authPage = document.getElementById('authPage');
const otpPage = document.getElementById('otpPage');
const dashboardPage = document.getElementById('dashboardPage');
const addPage = document.getElementById('addPage');

const sendOtpBtn = document.getElementById('sendOtpBtn');
const phoneInput = document.getElementById('phoneInput');
const otpInput = document.getElementById('otpInput');
const verifyOtpBtn = document.getElementById('verifyOtpBtn');
const backToAuth = document.getElementById('backToAuth');
const toDashboardGuest = document.getElementById('toDashboardGuest');
const userPhone = document.getElementById('userPhone');

const stallsGrid = document.getElementById('stallsGrid');
const filterCuisine = document.getElementById('filterCuisine');
const searchInput = document.getElementById('searchInput');
const refreshBtn = document.getElementById('refreshBtn');

const addBtn = document.getElementById('addBtn');
const publishStallBtn = document.getElementById('publishStallBtn');
const cancelAddBtn = document.getElementById('cancelAddBtn');
const addNote = document.getElementById('addNote');

const detailModal = document.getElementById('detailModal');
const detailName = document.getElementById('detailName');
const detailCuisine = document.getElementById('detailCuisine');
const detailDesc = document.getElementById('detailDesc');
const detailMenu = document.getElementById('detailMenu');
const detailLocation = document.getElementById('detailLocation');
const callLink = document.getElementById('callLink');
const closeDetail = document.getElementById('closeDetail');

const editBtn = document.getElementById('editBtn');
const deleteBtn = document.getElementById('deleteBtn');

const homeBtn = document.getElementById('homeBtn');
const navHome = document.getElementById('navHome');
const navAdd = document.getElementById('navAdd');
const signOutBtn = document.getElementById('signOutBtn');

// ----------------------------------------------------
// App state
// ----------------------------------------------------
let currentUser = null;
let stallsCache = {};
let tempPhone = null;
let selectedStallId = null;

// ----------------------------------------------------
// Helpers
// ----------------------------------------------------
function showPage(el) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  el.classList.add('active');
  window.scrollTo(0, 0);
}

function escapeHtml(str) {
  if (!str) return '';
  return String(str).replace(/[&<>\"']/g, s => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    "\"": "&quot;",
    "'": "&#39;"
  }[s]));
}
function capFirst(s) {
  if (!s) return '';
  return s.charAt(0).toUpperCase() + s.slice(1);
}

// ----------------------------------------------------
// Initial loading
// ----------------------------------------------------
setTimeout(() => {
  loadingScreen.style.display = 'none';
  showPage(authPage);
}, 800);

// ----------------------------------------------------
// Simulated OTP (123456)
// ----------------------------------------------------
sendOtpBtn.addEventListener('click', () => {
  const phone = phoneInput.value.trim();
  if (!phone) return alert('Please enter your phone number.');
  tempPhone = phone;
  alert('OTP sent! (Use code 123456)');
  showPage(otpPage);
});

verifyOtpBtn.addEventListener('click', () => {
  const code = otpInput.value.trim();
  if (code === "123456") {
    currentUser = { phoneNumber: tempPhone || "Guest" };
    onLogin();
  } else {
    alert('Incorrect OTP. Use 123456.');
  }
});

backToAuth.addEventListener('click', () => showPage(authPage));
toDashboardGuest.addEventListener('click', () => {
  currentUser = null;
  onLogin();
});

signOutBtn.addEventListener('click', () => {
  currentUser = null;
  showPage(authPage);
});

// ----------------------------------------------------
// On login success
// ----------------------------------------------------
function onLogin() {
  userPhone.textContent = currentUser ? (currentUser.phoneNumber || 'User') : 'Guest';
  showPage(dashboardPage);
  loadStalls();
}

// ----------------------------------------------------
// CRUD - Read (Load stalls)
// ----------------------------------------------------
async function loadStalls() {
  stallsGrid.innerHTML = '<div class="small">Loading stalls...</div>';
  try {
    const snapshot = await db.ref('stalls').once('value');
    const data = snapshot.val() || {};
    stallsCache = data;
    renderStalls(Object.entries(data).map(([id, obj]) => ({ id, ...obj })));
  } catch (err) {
    console.error(err);
    stallsGrid.innerHTML = '<div class="small">Failed to load stalls.</div>';
  }
}

function renderStalls(list) {
  const filter = filterCuisine.value;
  const q = (searchInput.value || '').toLowerCase();

  let filtered = list.filter(s => {
    if (filter && s.cuisine !== filter) return false;
    if (q && !(s.name && s.name.toLowerCase().includes(q)) && !(s.menuText && s.menuText.toLowerCase().includes(q))) return false;
    return true;
  });

  stallsGrid.innerHTML = '';

  if (filtered.length === 0) {
    stallsGrid.innerHTML = '<div class="small">No stalls found.</div>';
    return;
  }

  filtered.forEach(s => {
    const el = document.createElement('div');
    el.className = 'stall';
    el.innerHTML = `
      <h3>${escapeHtml(s.name || 'Unnamed')}</h3>
      <div class="meta">${escapeHtml(capFirst(s.cuisine || ''))} • ${escapeHtml(s.location || '')}</div>
      <div class="small" style="margin-top:8px">${escapeHtml(s.description || '')}</div>
      <div class="small" style="margin-top:8px; color: #007BFF; cursor: pointer;">View Details</div>
    `;
    el.addEventListener('click', () => openDetail(s, s.id));
    stallsGrid.appendChild(el);
  });
}

// ----------------------------------------------------
// CRUD - Detail (Read), Update, Delete
// ----------------------------------------------------
function openDetail(s, id) {
  selectedStallId = id;
  detailName.textContent = s.name || 'Unnamed';
  detailCuisine.textContent = capFirst(s.cuisine || '');
  detailDesc.textContent = s.description || '';
  detailLocation.textContent = s.location || '';
  callLink.href = 'tel:' + (s.phone || '');
  callLink.textContent = s.phone ? ('Call ' + s.phone) : 'No phone provided';

  detailMenu.innerHTML = '';
  (s.menuText || '').split('\n').filter(Boolean).forEach(line => {
    const div = document.createElement('div');
    div.className = 'small';
    div.textContent = line;
    detailMenu.appendChild(div);
  });

  detailModal.style.display = 'flex';
}

closeDetail.addEventListener('click', () => detailModal.style.display = 'none');
detailModal.addEventListener('click', e => { if (e.target === detailModal) detailModal.style.display = 'none'; });

// Delete
deleteBtn.addEventListener('click', async () => {
  if (!selectedStallId) return;
  if (!confirm('Are you sure you want to delete this stall?')) return;
  await db.ref('stalls/' + selectedStallId).remove();
  alert('Stall deleted!');
  detailModal.style.display = 'none';
  loadStalls();
});

// Edit
editBtn.addEventListener('click', async () => {
  if (!selectedStallId) return;
  const s = stallsCache[selectedStallId];
  if (!s) return;

  // Prefill add form
  document.getElementById('stallName').value = s.name;
  document.getElementById('stallCuisine').value = s.cuisine;
  document.getElementById('stallDesc').value = s.description;
  document.getElementById('stallPhone').value = s.phone;
  document.getElementById('stallLocation').value = s.location;
  document.getElementById('stallMenu').value = s.menuText;
  showPage(addPage);
  detailModal.style.display = 'none';

  // CRITICAL FIX: Switch button to update mode
  setupPublishButton('update');
});


// ----------------------------------------------------
// CRUD - Create / Update Logic
// ----------------------------------------------------

// Function to handle stall update
async function updateExistingStall() {
  const name = document.getElementById('stallName').value.trim();
  const cuisine = document.getElementById('stallCuisine').value;
  const description = document.getElementById('stallDesc').value.trim();
  const phone = document.getElementById('stallPhone').value.trim();
  const location = document.getElementById('stallLocation').value.trim();
  const menuText = document.getElementById('stallMenu').value.trim();
  
  if (!selectedStallId) return; 

  await db.ref('stalls/' + selectedStallId).update({
    name, cuisine, description, phone, location, menuText, updatedAt: Date.now()
  });
  alert('Stall updated!');
  await loadStalls();
  showPage(dashboardPage);
  
  // After update, reset button to 'create' mode
  setupPublishButton('create');
}

// Function to handle new stall creation
async function createNewStall() {
  const name = document.getElementById('stallName').value.trim();
  const cuisine = document.getElementById('stallCuisine').value;
  const description = document.getElementById('stallDesc').value.trim();
  const phone = document.getElementById('stallPhone').value.trim();
  const location = document.getElementById('stallLocation').value.trim();
  const menuText = document.getElementById('stallMenu').value.trim();

  if (!name || !cuisine) {
    addNote.textContent = 'Please fill in name and cuisine.';
    return;
  }
  
  // Clear any existing note
  addNote.textContent = ''; 

  const newRef = db.ref('stalls').push();
  await newRef.set({
    name, cuisine, description, phone, location, menuText,
    createdAt: Date.now(),
    createdBy: currentUser ? currentUser.phoneNumber : 'guest'
  });

  addNote.textContent = 'Stall added successfully!';
  await loadStalls();
  showPage(dashboardPage);

  // Clear the form after successful submission
  document.getElementById('stallName').value = '';
  document.getElementById('stallCuisine').value = 'momo'; 
  document.getElementById('stallDesc').value = '';
  document.getElementById('stallPhone').value = '';
  document.getElementById('stallLocation').value = '';
  document.getElementById('stallMenu').value = '';
}

// Helper to manage event listeners for the publish button
function setupPublishButton(mode) {
    // 1. Always remove any existing listeners first
    publishStallBtn.removeEventListener('click', createNewStall);
    publishStallBtn.removeEventListener('click', updateExistingStall);
    // Ensure the confusing .onclick is nullified
    publishStallBtn.onclick = null; 

    // 2. Attach the correct listener based on mode
    if (mode === 'update') {
        publishStallBtn.addEventListener('click', updateExistingStall);
    } else { // 'create' mode (default)
        publishStallBtn.addEventListener('click', createNewStall);
        
        // Also ensure form is cleared when setting up 'create' mode
        document.getElementById('stallName').value = '';
        document.getElementById('stallCuisine').value = 'momo'; 
        document.getElementById('stallDesc').value = '';
        document.getElementById('stallPhone').value = '';
        document.getElementById('stallLocation').value = '';
        document.getElementById('stallMenu').value = '';
        addNote.textContent = '';
    }
}


// ----------------------------------------------------
// Filters + Search + Navigation
// ----------------------------------------------------
refreshBtn.addEventListener('click', loadStalls);
filterCuisine.addEventListener('change', () => renderStalls(Object.entries(stallsCache).map(([id, obj]) => ({ id, ...obj }))));
searchInput.addEventListener('input', () => renderStalls(Object.entries(stallsCache).map(([id, obj]) => ({ id, ...obj }))));

// Function to navigate to the Add Page and ensure 'create' mode is active
function goToAddePage() {
    setupPublishButton('create'); 
    showPage(addPage);
}

// Function to navigate to the Dashboard Page and ensure 'create' mode is active
function goToDashboard() {
    setupPublishButton('create'); 
    showPage(dashboardPage);
}

// Navigation Listeners 
addBtn.addEventListener('click', goToAddePage);
navAdd.addEventListener('click', goToAddePage);

cancelAddBtn.addEventListener('click', goToDashboard);
navHome.addEventListener('click', goToDashboard);
homeBtn.addEventListener('click', goToDashboard);

// Initial setup
setupPublishButton('create');