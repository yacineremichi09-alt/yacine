document.addEventListener('DOMContentLoaded', () => {
  // ===== CONFIGURATION & STATE =====
  const DEFAULT_CREDENTIALS = {
    username: 'admin',
    password: 'admin123'
  };

  let maillots = [];
  let isAdmin = sessionStorage.getItem('single_admin_logged') === 'true';

  // ===== DOM ELEMENTS =====
  const rosterContainer = document.querySelector('.roster');
  const loginNavBtn = document.getElementById('login-nav-btn');
  const loginModal = document.getElementById('login-modal');
  const closeLoginBtn = document.getElementById('close-login-btn');
  const loginForm = document.getElementById('login-form');
  const loginError = document.getElementById('login-error');
  
  const jerseyModal = document.getElementById('jersey-modal');
  const closeJerseyBtn = document.getElementById('close-jersey-btn');
  const cancelJerseyBtn = document.getElementById('cancel-jersey-btn');
  const jerseyForm = document.getElementById('jersey-form');
  const jerseyModalTitle = document.getElementById('jersey-modal-title');
  const jerseyModalSubtitle = document.getElementById('jersey-modal-subtitle');
  
  const adminDock = document.getElementById('admin-dock');
  const dockAddBtn = document.getElementById('dock-add-btn');
  const dockLogoutBtn = document.getElementById('dock-logout-btn');
  const toastContainer = document.getElementById('toast-container');

  // ===== TOAST SYSTEM =====
  function showToast(message, type = 'success') {
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    
    toast.innerHTML = `
      <div class="toast-content">${message}</div>
      <button class="toast-close">&times;</button>
    `;
    
    toastContainer.appendChild(toast);
    
    // Trigger animation
    setTimeout(() => toast.classList.add('show'), 10);
    
    // Close on click
    toast.querySelector('.toast-close').addEventListener('click', () => {
      toast.classList.remove('show');
      setTimeout(() => toast.remove(), 400);
    });
    
    // Auto remove
    setTimeout(() => {
      if (toast.parentNode) {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 400);
      }
    }, 4000);
  }

  // ===== DATA INITIALIZATION & RENDERING =====
  function initData() {
    const localData = localStorage.getItem('single_maillots');
    
    if (localData) {
      try {
        maillots = JSON.parse(localData);
      } catch (e) {
        console.error('Error parsing local storage data:', e);
        maillots = parseFromDOM();
      }
    } else {
      maillots = parseFromDOM();
      if (maillots.length === 0) {
        // Fallback default list if DOM was empty
        maillots = [
          { url: 'https://maxikits.com/es/produit/espagne-maillot-exterieur-22-23-version-player/', flag: '🇪🇸', number: '01', country: 'Espagne', name: 'Maillot Extérieur 26/27', meta: 'Maxi Kits' },
          { url: 'https://maxikits.com/es/produit/argentina-jersey-de-visita-22-23/', flag: '🇦🇷', number: '02', country: 'Argentine', name: 'Maillot Extérieur 26/27', meta: 'Maxi Kits' },
          { url: 'https://maxikits.com/produit/allemagne-maillot-exterieur-2020-21/', flag: '🇩🇪', number: '03', country: 'Allemagne', name: 'Maillot Extérieur 26/27', meta: 'Maxi Kits' },
          { url: 'https://maxikits.com/es/produit/belgica-jersey-visitante-2020/', flag: '🇧🇪', number: '04', country: 'Belgique', name: 'Maillot Extérieur 26/27', meta: 'Maxi Kits' },
          { url: 'https://maxikits.com/produit/norvege-maillot-exterieur-26-27-enfant/', flag: '🇳🇴', number: '05', country: 'Norvège', name: 'Maillot Extérieur 26/27', meta: 'Maxi Kits' },
          { url: 'https://maxikits.com/produit/bresil-maillot-exterieur-26-27/', flag: '🇧🇷', number: '06', country: 'Brésil', name: 'Maillot Domicile 26/27', meta: 'Maxi Kits' },
          { url: 'https://maxikits.com/en/produit/pays-bas-maillot-domicile-22-23-version-player/', flag: '🇳🇱', number: '07', country: 'Pays-Bas', name: 'Maillot Domicile 26/27', meta: 'Maxi Kits' },
          { url: 'https://maxikits.com/en/produit/france-away-jersey-26-27/', flag: '🇫🇷', number: '08', country: 'France', name: 'Maillot Extérieur 26/27', meta: 'Maxi Kits' }
        ];
      }
      saveToStorage();
    }
  }

  function parseFromDOM() {
    const list = [];
    const cards = rosterContainer.querySelectorAll('.kit-card');
    
    cards.forEach(card => {
      const url = card.getAttribute('href');
      const number = card.querySelector('.kit-number')?.textContent.trim() || '';
      const flag = card.querySelector('.kit-flag')?.textContent.trim() || '';
      const country = card.querySelector('.kit-country')?.textContent.trim() || '';
      const name = card.querySelector('.kit-name')?.textContent.trim() || '';
      const meta = card.querySelector('.kit-meta')?.textContent.trim() || '';
      
      list.push({ url, flag, number, country, name, meta });
    });
    
    return list;
  }

  function saveToStorage() {
    localStorage.setItem('single_maillots', JSON.stringify(maillots));
  }

  function renderMaillots() {
    // Clear container
    rosterContainer.innerHTML = '';
    
    if (maillots.length === 0) {
      rosterContainer.innerHTML = `
        <div class="roster-empty">
          <h4 class="display">Aucun maillot</h4>
          <p>La collection est vide pour le moment. ${isAdmin ? "Cliquez sur 'Ajouter' dans le dock pour en créer un nouveau." : "Revenez bientôt pour de nouveaux produits !"}</p>
          ${isAdmin ? `<button class="btn btn-primary" id="empty-add-btn">Ajouter un maillot</button>` : ''}
        </div>
      `;
      
      if (isAdmin) {
        document.getElementById('empty-add-btn').addEventListener('click', openAddModal);
      }
      return;
    }
    
    maillots.forEach((item, index) => {
      const card = document.createElement('a');
      card.className = 'kit-card';
      card.href = item.url;
      card.target = '_blank';
      card.rel = 'noopener';
      
      card.innerHTML = `
        <!-- Admin actions -->
        <div class="admin-card-actions">
          <button class="admin-card-btn btn-edit" data-index="${index}" title="Modifier">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"></path><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path></svg>
          </button>
          <button class="admin-card-btn btn-delete" data-index="${index}" title="Supprimer">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>
          </button>
        </div>
        
        <div class="kit-top">
          <div class="kit-number">${item.number}</div>
          <div class="kit-flag">${item.flag}</div>
        </div>
        <div class="kit-body">
          <div class="kit-country">${item.country}</div>
          <div class="kit-name display">${item.name}</div>
          <div class="kit-meta">${item.meta}</div>
          <div class="kit-cta">Voir la référence <span class="arrow">→</span></div>
        </div>
      `;
      
      // Stop propagation on admin buttons clicks
      const editBtn = card.querySelector('.btn-edit');
      const deleteBtn = card.querySelector('.btn-delete');
      
      editBtn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        openEditModal(index);
      });
      
      deleteBtn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        deleteJersey(index);
      });
      
      rosterContainer.appendChild(card);
    });
  }

  // ===== ADMIN MODE SYSTEM =====
  function toggleAdminMode(enabled) {
    isAdmin = enabled;
    if (enabled) {
      document.body.classList.add('admin-mode');
      loginNavBtn.textContent = 'Admin Mode';
      sessionStorage.setItem('single_admin_logged', 'true');
    } else {
      document.body.classList.remove('admin-mode');
      loginNavBtn.textContent = 'Connexion';
      sessionStorage.removeItem('single_admin_logged');
    }
    renderMaillots();
  }

  // ===== MODAL UTILITIES =====
  function openModal(modal) {
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  function closeModal(modal) {
    modal.classList.remove('active');
    document.body.style.overflow = '';
  }

  // Escape key closes open modals
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeModal(loginModal);
      closeModal(jerseyModal);
    }
  });

  // ===== LOGIN ACTION =====
  loginNavBtn.addEventListener('click', (e) => {
    e.preventDefault();
    if (isAdmin) {
      // If already admin, scroll down or notify (the dock is already visible)
      showToast('Vous êtes déjà connecté en tant qu\'administrateur.', 'success');
      // Smooth scroll to roster to show actions
      document.getElementById('roster').scrollIntoView({ behavior: 'smooth' });
    } else {
      loginForm.reset();
      loginError.style.display = 'none';
      openModal(loginModal);
    }
  });

  closeLoginBtn.addEventListener('click', () => closeModal(loginModal));

  loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const usernameInput = document.getElementById('login-username').value;
    const passwordInput = document.getElementById('login-password').value;
    
    if (usernameInput === DEFAULT_CREDENTIALS.username && passwordInput === DEFAULT_CREDENTIALS.password) {
      toggleAdminMode(true);
      closeModal(loginModal);
      showToast('Connexion réussie. Mode administrateur activé !', 'success');
      // Scroll to roster to show the admin controls on kits
      setTimeout(() => {
        document.getElementById('roster').scrollIntoView({ behavior: 'smooth' });
      }, 500);
    } else {
      loginError.textContent = 'Identifiants incorrects. Veuillez réessayer.';
      loginError.style.display = 'block';
      showToast('Échec de la connexion.', 'error');
    }
  });

  // ===== DOCK ACTIONS =====
  dockLogoutBtn.addEventListener('click', () => {
    toggleAdminMode(false);
    showToast('Déconnexion réussie.', 'success');
  });

  dockAddBtn.addEventListener('click', openAddModal);

  // ===== CRUD HANDLERS =====
  function openAddModal() {
    jerseyForm.reset();
    document.getElementById('jersey-index').value = '';
    jerseyModalTitle.textContent = 'Ajouter un maillot';
    jerseyModalSubtitle.textContent = 'Ajouter une nouvelle référence à la collection';
    openModal(jerseyModal);
  }

  function openEditModal(index) {
    const item = maillots[index];
    document.getElementById('jersey-index').value = index;
    document.getElementById('jersey-flag').value = item.flag;
    document.getElementById('jersey-country').value = item.country;
    document.getElementById('jersey-number').value = item.number;
    document.getElementById('jersey-meta').value = item.meta;
    document.getElementById('jersey-name').value = item.name;
    document.getElementById('jersey-url').value = item.url;
    
    jerseyModalTitle.textContent = 'Modifier le maillot';
    jerseyModalSubtitle.textContent = `Édition du maillot #${item.number} (${item.country})`;
    openModal(jerseyModal);
  }

  closeJerseyBtn.addEventListener('click', () => closeModal(jerseyModal));
  cancelJerseyBtn.addEventListener('click', () => closeModal(jerseyModal));

  jerseyForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const indexVal = document.getElementById('jersey-index').value;
    const flag = document.getElementById('jersey-flag').value.trim();
    const country = document.getElementById('jersey-country').value.trim();
    const number = document.getElementById('jersey-number').value.trim();
    const meta = document.getElementById('jersey-meta').value.trim();
    const name = document.getElementById('jersey-name').value.trim();
    const url = document.getElementById('jersey-url').value.trim();
    
    const newJersey = { url, flag, number, country, name, meta };
    
    if (indexVal === '') {
      // Create new
      maillots.push(newJersey);
      showToast(`${country} ajouté à la collection !`, 'success');
    } else {
      // Edit existing
      const idx = parseInt(indexVal, 10);
      maillots[idx] = newJersey;
      showToast(`Maillot de la sélection ${country} mis à jour.`, 'success');
    }
    
    saveToStorage();
    renderMaillots();
    closeModal(jerseyModal);
  });

  function deleteJersey(index) {
    const item = maillots[index];
    if (confirm(`Voulez-vous vraiment supprimer le maillot ${item.name} (${item.country}) ?`)) {
      maillots.splice(index, 1);
      saveToStorage();
      renderMaillots();
      showToast(`Le maillot ${item.country} a été retiré.`, 'success');
    }
  }

  // ===== INITIAL LOAD =====
  initData();
  toggleAdminMode(isAdmin); // Ensure UI matches session state
});
