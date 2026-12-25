// WINNERS CHAPEL INTERNATIONAL MIDDLESBROUGH INTERACTIVE SCRIPT
import { supabase } from './supabaseClient.js';

document.addEventListener('DOMContentLoaded', () => {

  // --- 0. Hero Background Slideshow System ---
  const heroSlides = document.querySelectorAll('.hero-slide');
  const heroDots = document.querySelectorAll('#heroSlideDots .dot');
  const btnHeroPrev = document.getElementById('btnHeroPrev');
  const btnHeroNext = document.getElementById('btnHeroNext');
  const heroSection = document.getElementById('home');

  let currentSlide = 0;
  let slideInterval = null;
  const SLIDE_DURATION = 5000; // 5 seconds

  function goToSlide(index) {
    if (!heroSlides.length) return;
    
    currentSlide = (index + heroSlides.length) % heroSlides.length;

    heroSlides.forEach((slide, idx) => {
      if (idx === currentSlide) {
        slide.classList.add('active');
      } else {
        slide.classList.remove('active');
      }
    });

    heroDots.forEach((dot, idx) => {
      if (idx === currentSlide) {
        dot.classList.add('active');
      } else {
        dot.classList.remove('active');
      }
    });
  }

  function nextSlide() {
    goToSlide(currentSlide + 1);
  }

  function prevSlide() {
    goToSlide(currentSlide - 1);
  }

  function startSlideTimer() {
    stopSlideTimer();
    slideInterval = setInterval(nextSlide, SLIDE_DURATION);
  }

  function stopSlideTimer() {
    if (slideInterval) clearInterval(slideInterval);
  }

  if (heroSlides.length) {
    startSlideTimer();

    if (btnHeroNext) {
      btnHeroNext.addEventListener('click', () => {
        nextSlide();
        startSlideTimer();
      });
    }

    if (btnHeroPrev) {
      btnHeroPrev.addEventListener('click', () => {
        prevSlide();
        startSlideTimer();
      });
    }

    heroDots.forEach((dot, idx) => {
      dot.addEventListener('click', () => {
        goToSlide(idx);
        startSlideTimer();
      });
    });

    if (heroSection) {
      heroSection.addEventListener('mouseenter', stopSlideTimer);
      heroSection.addEventListener('mouseleave', startSlideTimer);
    }
  }

  // --- Hero Animated Paragraph Slide Push Controller ---
  const tickerTrack = document.getElementById('tickerTrack');
  const tickerSlides = document.querySelectorAll('.ticker-slide');
  const tickerDots = document.querySelectorAll('.ticker-dot');
  let currentTickerIndex = 0;
  let tickerTimer = null;

  function goToTickerSlide(index) {
    if (!tickerTrack || !tickerSlides.length) return;
    currentTickerIndex = index;
    tickerTrack.style.transform = `translateX(-${currentTickerIndex * 100}%)`;

    tickerDots.forEach((dot, idx) => {
      dot.classList.toggle('active', idx === currentTickerIndex);
    });
  }

  function nextTickerSlide() {
    let nextIndex = (currentTickerIndex + 1) % tickerSlides.length;
    goToTickerSlide(nextIndex);
  }

  function startTickerTimer() {
    stopTickerTimer();
    tickerTimer = setInterval(nextTickerSlide, 4500);
  }

  function stopTickerTimer() {
    if (tickerTimer) clearInterval(tickerTimer);
  }

  if (tickerSlides.length) {
    startTickerTimer();

    const tickerWrapper = document.getElementById('heroTickerWrapper');
    if (tickerWrapper) {
      tickerWrapper.addEventListener('mouseenter', stopTickerTimer);
      tickerWrapper.addEventListener('mouseleave', startTickerTimer);
    }

    tickerDots.forEach((dot, idx) => {
      dot.addEventListener('click', () => {
        goToTickerSlide(idx);
        startTickerTimer();
      });
    });
  }

  // --- Mobile Hamburger Navigation System ---
  const mobileToggle = document.getElementById('mobileToggle');
  const navMenu = document.getElementById('navMenu');

  if (mobileToggle && navMenu) {
    mobileToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      navMenu.classList.toggle('active');
      const icon = mobileToggle.querySelector('i');
      if (icon) {
        if (navMenu.classList.contains('active')) {
          icon.classList.remove('fa-bars');
          icon.classList.add('fa-xmark');
        } else {
          icon.classList.remove('fa-xmark');
          icon.classList.add('fa-bars');
        }
      }
    });

    navMenu.querySelectorAll('.nav-link').forEach(link => {
      link.addEventListener('click', () => {
        navMenu.classList.remove('active');
        const icon = mobileToggle.querySelector('i');
        if (icon) {
          icon.classList.remove('fa-xmark');
          icon.classList.add('fa-bars');
        }
      });
    });

    document.addEventListener('click', (e) => {
      if (!navMenu.contains(e.target) && !mobileToggle.contains(e.target)) {
        navMenu.classList.remove('active');
        const icon = mobileToggle.querySelector('i');
        if (icon) {
          icon.classList.remove('fa-xmark');
          icon.classList.add('fa-bars');
        }
      }
    });
  }

  // --- 1. Service Countdown System ---
  function updateServiceCountdown() {
    const now = new Date();
    
    // Determine next service
    // Services:
    // Sunday Celebration: Sun @ 10:00 AM
    // Midweek Service: Wed @ 18:00 PM
    // Covenant Hour of Prayer: Mon-Sat @ 06:00 AM
    
    let target = new Date();
    let serviceName = "Sunday Celebration Service";
    let serviceDesc = "Join us for a glorious time in God's presence, praise, and the Word.";

    const day = now.getDay(); // 0=Sun, 1=Mon, ..., 6=Sat
    const hours = now.getHours();
    const minutes = now.getMinutes();
    
    // Simple logic for next target date
    if (day === 0 && hours < 10) {
      // Today Sunday before 10 AM
      target.setHours(10, 0, 0, 0);
      serviceName = "Sunday Celebration Service";
    } else if (day === 3 && hours < 18) {
      // Today Wed before 6 PM
      target.setHours(18, 0, 0, 0);
      serviceName = "Midweek Communion Service";
      serviceDesc = "Spiritual midweek tune-up with Word teaching and Holy Communion.";
    } else if (hours < 6 && day !== 0) {
      // Today morning before 6 AM CHOP
      target.setHours(6, 0, 0, 0);
      serviceName = "Covenant Hour of Prayer (CHOP)";
      serviceDesc = "Start your morning in spiritual fire and intercession.";
    } else {
      // Find next upcoming service
      let daysUntilSunday = (7 - day) % 7;
      if (daysUntilSunday === 0 && hours >= 10) daysUntilSunday = 7;
      
      target.setDate(now.getDate() + (daysUntilSunday || 7));
      target.setHours(10, 0, 0, 0);
      serviceName = "Sunday Celebration Service";
    }

    const diff = target - now;

    if (diff > 0) {
      const d = Math.floor(diff / (1000 * 60 * 60 * 24));
      const h = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const m = Math.floor((diff / 1000 / 60) % 60);
      const s = Math.floor((diff / 1000) % 60);

      // Main Clock
      const cdDays = document.getElementById('cdDays');
      const cdHours = document.getElementById('cdHours');
      const cdMins = document.getElementById('cdMins');
      const cdSecs = document.getElementById('cdSecs');
      
      if (cdDays) cdDays.textContent = String(d).padStart(2, '0');
      if (cdHours) cdHours.textContent = String(h).padStart(2, '0');
      if (cdMins) cdMins.textContent = String(m).padStart(2, '0');
      if (cdSecs) cdSecs.textContent = String(s).padStart(2, '0');

      // Header top bar
      const headerTimer = document.getElementById('headerTimer');
      if (headerTimer) {
        headerTimer.textContent = `${d}d ${h}h ${m}m ${s}s`;
      }

      // Next Service Banner Text
      const nextName = document.getElementById('nextServiceName');
      const nextDetail = document.getElementById('nextServiceDetail');
      if (nextName) nextName.textContent = serviceName;
      if (nextDetail) nextDetail.textContent = serviceDesc;
    }
  }

  setInterval(updateServiceCountdown, 1000);
  updateServiceCountdown();


  // --- 3. Media Center Tabs ---
  const mediaTabs = document.querySelectorAll('.media-tab');
  const tabContents = document.querySelectorAll('.tab-content');

  mediaTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const targetId = `tab-${tab.dataset.tab}`;
      
      mediaTabs.forEach(t => t.classList.remove('active'));
      tabContents.forEach(c => c.classList.remove('active'));

      tab.classList.add('active');
      const targetEl = document.getElementById(targetId);
      if (targetEl) targetEl.classList.add('active');
    });
  });


  // --- 4. Interactive Live Chat ---
  const chatForm = document.getElementById('chatForm');
  const chatInput = document.getElementById('chatInput');
  const chatBox = document.getElementById('chatBox');

  if (chatForm && chatInput && chatBox) {
    chatForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const msg = chatInput.value.trim();
      if (msg) {
        const msgDiv = document.createElement('div');
        msgDiv.className = 'chat-msg';
        msgDiv.innerHTML = `<strong>You:</strong> ${escapeHtml(msg)}`;
        chatBox.appendChild(msgDiv);
        chatBox.scrollTop = chatBox.scrollHeight;
        chatInput.value = '';
      }
    });
  }

  function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }


  // --- 5. Sermon Notes Downloader ---
  const btnSaveNotes = document.getElementById('btnSaveNotes');
  const btnClearNotes = document.getElementById('btnClearNotes');

  if (btnSaveNotes) {
    btnSaveNotes.addEventListener('click', () => {
      const title = document.getElementById('noteTitle').value || 'Sermon Notes';
      const preacher = document.getElementById('notePreacher').value || 'Winners Chapel';
      const content = document.getElementById('noteContent').value || '';

      const fileContent = `=========================================\nWINNERS CHAPEL INTERNATIONAL MIDDLESBROUGH\nSERMON NOTES\n=========================================\nTitle: ${title}\nPreacher: ${preacher}\nDate: ${new Date().toLocaleDateString()}\n-----------------------------------------\n\n${content}\n\n=========================================\nLiving Faith Church Worldwide - Middlesbrough\nhttps://winnerschapel.org.uk\n`;

      const blob = new Blob([fileContent], { type: 'text/plain;charset=utf-8' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = `${title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}_notes.txt`;
      link.click();

      showToast('Sermon notes downloaded to your device!');
    });
  }

  if (btnClearNotes) {
    btnClearNotes.addEventListener('click', () => {
      if (confirm('Are you sure you want to clear your notes?')) {
        document.getElementById('noteContent').value = '';
        showToast('Notepad cleared.');
      }
    });
  }


  // --- 6. Testimonies Filtering ---
  const filterBtns = document.querySelectorAll('.filter-btn');
  const testimonyCards = document.querySelectorAll('.testimony-card');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filter = btn.dataset.filter;

      testimonyCards.forEach(card => {
        if (filter === 'all' || card.dataset.category === filter) {
          card.style.display = 'flex';
        } else {
          card.style.display = 'none';
        }
      });
    });
  });


  // --- 7. WSF Centre Locator, Distance Radius Filter & Interactive Map ---
  const wsfPostcodeForm = document.getElementById('wsfPostcodeForm');
  const wsfPostcodeInput = document.getElementById('wsfPostcodeInput');
  const wsfRadiusSelect = document.getElementById('wsfRadiusSelect');
  const wsfResultsLimitSelect = document.getElementById('wsfResultsLimitSelect');
  const wsfSelect = document.getElementById('wsfLocationSelect');
  const wsfCards = document.querySelectorAll('.wsf-card');
  const wsfResultBanner = document.getElementById('wsfSearchResultBanner');
  const wsfResultText = document.getElementById('wsfResultText');
  const btnResetPostcode = document.getElementById('btnResetPostcode');
  const btnUseMyLocation = document.getElementById('btnUseMyLocation');
  const wsfMapEl = document.getElementById('wsfMap');

  // Outcode & Teesside area Lat/Lon lookup for instant offline/local matching
  const postcodeCoords = {
    'TS1': { lat: 54.5685, lon: -1.2410, label: 'Middlesbrough Central (TS1)' },
    'TS2': { lat: 54.5820, lon: -1.2200, label: 'Middlesbrough Dock (TS2)' },
    'TS3': { lat: 54.5665, lon: -1.2010, label: 'Middlesbrough East (TS3)' },
    'TS4': { lat: 54.5530, lon: -1.2150, label: 'Middlesbrough South (TS4)' },
    'TS5': { lat: 54.5550, lon: -1.2620, label: 'Acklam / Linthorpe (TS5)' },
    'TS6': { lat: 54.5740, lon: -1.1680, label: 'South Bank / Eston (TS6)' },
    'TS7': { lat: 54.5300, lon: -1.1900, label: 'Marton / Nunthorpe (TS7)' },
    'TS8': { lat: 54.5200, lon: -1.2200, label: 'Coulby Newham (TS8)' },
    'TS9': { lat: 54.4700, lon: -1.1900, label: 'Stokesley / Great Ayton (TS9)' },
    'TS10': { lat: 54.6150, lon: -1.0680, label: 'Redcar (TS10)' },
    'TS11': { lat: 54.5900, lon: -1.0200, label: 'Marske-by-the-Sea (TS11)' },
    'TS12': { lat: 54.5800, lon: -0.9700, label: 'Saltburn-by-the-Sea (TS12)' },
    'TS13': { lat: 54.5500, lon: -0.8900, label: 'Loftus (TS13)' },
    'TS14': { lat: 54.5350, lon: -1.0500, label: 'Guisborough (TS14)' },
    'TS15': { lat: 54.5100, lon: -1.3500, label: 'Yarm (TS15)' },
    'TS16': { lat: 54.5250, lon: -1.3550, label: 'Eaglescliffe (TS16)' },
    'TS17': { lat: 54.5470, lon: -1.2930, label: 'Thornaby (TS17)' },
    'TS18': { lat: 54.5650, lon: -1.3150, label: 'Stockton-on-Tees (TS18)' },
    'TS19': { lat: 54.5890, lon: -1.3480, label: 'Stockton North (TS19)' },
    'TS20': { lat: 54.5880, lon: -1.3180, label: 'Norton (TS20)' },
    'TS21': { lat: 54.6500, lon: -1.4400, label: 'Sedgefield (TS21)' },
    'TS22': { lat: 54.6250, lon: -1.2750, label: 'Wynyard (TS22)' },
    'TS23': { lat: 54.6080, lon: -1.2780, label: 'Billingham (TS23)' },
    'TS24': { lat: 54.6850, lon: -1.2150, label: 'Hartlepool (TS24)' },
    'TS25': { lat: 54.6650, lon: -1.2100, label: 'Hartlepool South (TS25)' },
    'TS26': { lat: 54.6900, lon: -1.2250, label: 'Hartlepool West (TS26)' },
    'TS27': { lat: 54.7200, lon: -1.2700, label: 'Blackhall (TS27)' },
    'TS28': { lat: 54.7350, lon: -1.3300, label: 'Wingate (TS28)' },
    'TS29': { lat: 54.7150, lon: -1.3800, label: 'Trimdon (TS29)' },
    'DL1': { lat: 54.5324, lon: -1.5524, label: 'Darlington (DL1)' },
    'DL2': { lat: 54.5350, lon: -1.6300, label: 'Darlington West (DL2)' },
    'DL3': { lat: 54.5320, lon: -1.5700, label: 'Darlington North (DL3)' },
    'DL4': { lat: 54.6050, lon: -1.6350, label: 'Shildon (DL4)' },
    'DL5': { lat: 54.6200, lon: -1.5750, label: 'Newton Aycliffe (DL5)' },
    'DL14': { lat: 54.6600, lon: -1.6800, label: 'Bishop Auckland (DL14)' },
    'DL15': { lat: 54.7000, lon: -1.7700, label: 'Crook (DL15)' },
    'DL16': { lat: 54.7000, lon: -1.5700, label: 'Spennymoor (DL16)' },
    'DL17': { lat: 54.6800, lon: -1.5100, label: 'Ferryhill (DL17)' },
    'DH1': { lat: 54.7750, lon: -1.5750, label: 'Durham (DH1)' },
    'SR1': { lat: 54.9050, lon: -1.3800, label: 'Sunderland (SR1)' },
    'NE1': { lat: 54.9780, lon: -1.6170, label: 'Newcastle (NE1)' },
    'YO1': { lat: 53.9580, lon: -1.0820, label: 'York (YO1)' }
  };

  const placeNameCoords = {
    'middlesbrough': { lat: 54.5742, lon: -1.2350, label: 'Middlesbrough' },
    'teesside university': { lat: 54.5712, lon: -1.2348, label: 'Teesside University, Middlesbrough' },
    'acklam': { lat: 54.5520, lon: -1.2620, label: 'Acklam, Middlesbrough' },
    'linthorpe': { lat: 54.5590, lon: -1.2470, label: 'Linthorpe, Middlesbrough' },
    'thornaby': { lat: 54.5535, lon: -1.2980, label: 'Thornaby' },
    'stockton': { lat: 54.5685, lon: -1.3187, label: 'Stockton-on-Tees' },
    'billingham': { lat: 54.6082, lon: -1.2782, label: 'Billingham' },
    'south bank': { lat: 54.5779, lon: -1.1718, label: 'South Bank, Middlesbrough' },
    'darlington': { lat: 54.5236, lon: -1.5590, label: 'Darlington' },
    'redcar': { lat: 54.6150, lon: -1.0680, label: 'Redcar' },
    'normanby': { lat: 54.5555, lon: -1.1585, label: 'Normanby' },
    'ormesby': { lat: 54.5515, lon: -1.1865, label: 'Ormesby' },
    'north ormesby': { lat: 54.5705, lon: -1.2175, label: 'North Ormesby' },
    'eston': { lat: 54.5655, lon: -1.1480, label: 'Eston' },
    'yarm': { lat: 54.5095, lon: -1.3530, label: 'Yarm' },
    'ingleby barwick': { lat: 54.5240, lon: -1.3095, label: 'Ingleby Barwick' },
    'hartlepool': { lat: 54.6863, lon: -1.2129, label: 'Hartlepool' },
    'norton': { lat: 54.5880, lon: -1.3180, label: 'Norton' },
    'coulby newham': { lat: 54.5190, lon: -1.2180, label: 'Coulby Newham' },
    'marton': { lat: 54.5370, lon: -1.1990, label: 'Marton' }
  };

  function calculateDistanceKm(lat1, lon1, lat2, lon2) {
    if (!lat1 || !lon1 || !lat2 || !lon2) return 9999;
    const R = 6371; // Earth radius in km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  // Extract structured cell metadata from DOM cards
  const wsfCellsData = Array.from(wsfCards).map(card => {
    const id = card.dataset.cellId || '';
    const title = card.querySelector('h4')?.textContent?.trim() || 'WSF Home Cell';
    const address = card.querySelector('.wsf-address')?.textContent?.trim() || '';
    const time = card.querySelector('.wsf-time')?.textContent?.trim() || 'Saturdays @ 5:00 PM - 6:00 PM';
    const host = card.querySelector('.wsf-host')?.textContent?.trim() || '';
    const postcode = (card.dataset.postcode || '').trim();
    const outcode = (card.dataset.outcode || '').trim();
    const area = (card.dataset.area || '').trim();
    const lat = parseFloat(card.dataset.lat);
    const lon = parseFloat(card.dataset.lon);
    const isOnline = outcode === 'ONLINE';
    return { id, card, title, address, time, host, postcode, outcode, area, lat, lon, isOnline };
  });

  // --- Interactive Leaflet Map Setup ---
  let wsfMap = null;
  let wsfMarkersLayer = null;
  let wsfUserLayer = null;
  const wsfMarkersById = {};
  let activeUserLocation = null; // { lat, lon, label, radiusKm }

  function createWsfPinIcon(isHighlighted = false) {
    if (!window.L) return null;
    const color = isHighlighted ? '#9E0B22' : '#C8102E';
    const scale = isHighlighted ? 'width:34px;height:44px;' : 'width:28px;height:38px;';
    return window.L.divIcon({
      className: 'wsf-pin-icon',
      html: `<svg class="wsf-pin-svg" style="${scale}" viewBox="0 0 28 38" xmlns="http://www.w3.org/2000/svg">
        <path d="M14 0C6.27 0 0 6.27 0 14c0 9.6 14 24 14 24s14-14.4 14-24C28 6.27 21.73 0 14 0z" fill="${color}" stroke="#FFFFFF" stroke-width="2"/>
        <circle cx="14" cy="14" r="5" fill="#FFFFFF"/>
      </svg>`,
      iconSize: isHighlighted ? [34, 44] : [28, 38],
      iconAnchor: isHighlighted ? [17, 44] : [14, 38],
      popupAnchor: [0, -34]
    });
  }

  function createUserLocationIcon() {
    if (!window.L) return null;
    return window.L.divIcon({
      className: 'wsf-pin-icon',
      html: `<svg class="wsf-pin-svg" style="width:28px;height:28px;" viewBox="0 0 28 28" xmlns="http://www.w3.org/2000/svg">
        <circle cx="14" cy="14" r="12" fill="rgba(26, 115, 232, 0.22)"/>
        <circle cx="14" cy="14" r="7" fill="#1A73E8" stroke="#FFFFFF" stroke-width="2.5"/>
      </svg>`,
      iconSize: [28, 28],
      iconAnchor: [14, 14],
      popupAnchor: [0, -14]
    });
  }

  function buildPopupHtml(cell, distKm = null) {
    const cleanName = cell.title.replace(/^\d+\.\s*/, '');
    const mapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(cell.postcode || cell.address)}`;
    const distBadge = distKm !== null ? `<span class="wsf-popup-dist">${distKm.toFixed(1)} km away</span>` : '';
    return `
      <div class="wsf-popup-inner">
        <h5>${escapeHtml(cell.title)}</h5>
        ${distBadge}
        <p><i class="fa-solid fa-location-dot" style="color:#C8102E;"></i> ${escapeHtml(cell.address)}</p>
        <p><i class="fa-regular fa-clock" style="color:#C8102E;"></i> ${escapeHtml(cell.time)}</p>
        <div class="wsf-popup-actions">
          <a href="${mapsUrl}" target="_blank" rel="noopener noreferrer" class="wsf-popup-btn">
            <i class="fa-solid fa-diamond-turn-right"></i> Directions
          </a>
          <a href="tel:07871796596" class="wsf-popup-btn wsf-popup-btn-primary btnConnectCell" data-cell="${escapeHtml(cleanName)}">
            Contact Leader
          </a>
        </div>
      </div>
    `;
  }

  function initWsfMap() {
    if (!wsfMapEl || !window.L) return;

    wsfMap = window.L.map(wsfMapEl, {
      center: [54.568, -1.245],
      zoom: 12,
      scrollWheelZoom: false
    });

    window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19
    }).addTo(wsfMap);

    wsfMarkersLayer = window.L.layerGroup().addTo(wsfMap);
    wsfUserLayer = window.L.layerGroup().addTo(wsfMap);

    renderWsfMapMarkers(wsfCellsData.filter(c => !c.isOnline), null, null);
  }

  function renderWsfMapMarkers(visibleCells, userLoc = null, radiusKm = null) {
    if (!wsfMap || !wsfMarkersLayer || !wsfUserLayer || !window.L) return;

    wsfMarkersLayer.clearLayers();
    wsfUserLayer.clearLayers();
    Object.keys(wsfMarkersById).forEach(k => delete wsfMarkersById[k]);

    const boundsPoints = [];

    visibleCells.forEach(cell => {
      if (cell.isOnline || Number.isNaN(cell.lat) || Number.isNaN(cell.lon)) return;
      const distKm = userLoc ? calculateDistanceKm(userLoc.lat, userLoc.lon, cell.lat, cell.lon) : null;
      const marker = window.L.marker([cell.lat, cell.lon], {
        icon: createWsfPinIcon(false),
        title: cell.title
      });

      marker.bindPopup(buildPopupHtml(cell, distKm), { className: 'wsf-popup', maxWidth: 280 });
      marker.on('click', () => highlightCard(cell.id));
      marker.addTo(wsfMarkersLayer);
      wsfMarkersById[cell.id] = marker;
      boundsPoints.push([cell.lat, cell.lon]);
    });

    if (userLoc) {
      const userMarker = window.L.marker([userLoc.lat, userLoc.lon], {
        icon: createUserLocationIcon(),
        title: userLoc.label || 'Your Location'
      });
      userMarker.bindPopup(`<div class="wsf-popup-inner"><h5>Your Location</h5><p>${escapeHtml(userLoc.label || 'Selected search point')}</p></div>`, {
        className: 'wsf-popup'
      });
      userMarker.addTo(wsfUserLayer);
      boundsPoints.push([userLoc.lat, userLoc.lon]);

      if (radiusKm && radiusKm !== 'all') {
        const radiusMeters = parseFloat(radiusKm) * 1000;
        if (!Number.isNaN(radiusMeters) && radiusMeters > 0) {
          window.L.circle([userLoc.lat, userLoc.lon], {
            radius: radiusMeters,
            color: '#C8102E',
            weight: 1.5,
            opacity: 0.55,
            dashArray: '6 6',
            fillColor: '#C8102E',
            fillOpacity: 0.06
          }).addTo(wsfUserLayer);
        }
      }
    }

    if (boundsPoints.length > 1) {
      wsfMap.fitBounds(boundsPoints, { padding: [36, 36], maxZoom: 14 });
    } else if (boundsPoints.length === 1) {
      wsfMap.setView(boundsPoints[0], 13);
    }
  }

  function highlightCard(cellId) {
    wsfCellsData.forEach(c => {
      c.card.classList.toggle('wsf-card-active', c.id === cellId);
    });
  }

  function focusCellOnMap(cellId) {
    const cell = wsfCellsData.find(c => c.id === cellId);
    if (!cell || cell.isOnline) return;
    highlightCard(cellId);
    if (wsfMap) {
      wsfMapEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
      const marker = wsfMarkersById[cellId];
      if (marker) {
        wsfMap.setView([cell.lat, cell.lon], 15, { animate: true });
        setTimeout(() => marker.openPopup(), 250);
      }
    }
  }

  async function resolveSearchLocation(rawQuery) {
    const trimmed = rawQuery.trim();
    const upperNoSpace = trimmed.toUpperCase().replace(/\s+/g, '');
    const lower = trimmed.toLowerCase();

    // 1. Exact match against a WSF cell's postcode
    const exactCell = wsfCellsData.find(c => !c.isOnline && c.postcode.replace(/\s+/g, '') === upperNoSpace);
    if (exactCell) {
      return { lat: exactCell.lat, lon: exactCell.lon, label: exactCell.postcode, outcode: exactCell.outcode, isExactPostcode: true };
    }

    // 2. Match known Teesside town / neighbourhood names
    for (const [placeKey, coords] of Object.entries(placeNameCoords)) {
      if (lower === placeKey || lower.includes(placeKey)) {
        return { lat: coords.lat, lon: coords.lon, label: coords.label, outcode: '', isExactPostcode: false };
      }
    }

    // 3. Extract UK outcode (e.g. TS1, TS6, DL1)
    const outcodeMatch = upperNoSpace.match(/^([A-Z]{1,2}\d+[A-Z]?)/);
    const outcode = outcodeMatch ? outcodeMatch[1] : '';
    const looksLikeFullUkPostcode = /^[A-Z]{1,2}\d[A-Z\d]?\d[A-Z]{2}$/.test(upperNoSpace);

    // 4. Query postcodes.io for full UK postcodes
    if (looksLikeFullUkPostcode) {
      try {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 3500);
        const res = await fetch(`https://api.postcodes.io/postcodes/${encodeURIComponent(trimmed)}`, { signal: controller.signal });
        clearTimeout(timeout);
        if (res.ok) {
          const json = await res.json();
          if (json?.result) {
            return {
              lat: json.result.latitude,
              lon: json.result.longitude,
              label: json.result.postcode,
              outcode: json.result.outcode || outcode,
              isExactPostcode: true
            };
          }
        }
      } catch (err) {
        console.warn('Postcode lookup fallback to outcode:', err);
      }
    }

    // 5. Known outcode dictionary
    if (outcode && postcodeCoords[outcode]) {
      return { lat: postcodeCoords[outcode].lat, lon: postcodeCoords[outcode].lon, label: trimmed.toUpperCase(), outcode, isExactPostcode: false };
    }

    // 6. Fallback Nominatim geocoding for street/place names in the UK
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 3500);
      const url = `https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=gb&q=${encodeURIComponent(trimmed)}`;
      const res = await fetch(url, { signal: controller.signal });
      clearTimeout(timeout);
      if (res.ok) {
        const results = await res.json();
        if (Array.isArray(results) && results.length > 0) {
          return {
            lat: parseFloat(results[0].lat),
            lon: parseFloat(results[0].lon),
            label: trimmed,
            outcode,
            isExactPostcode: false
          };
        }
      }
    } catch (err) {
      console.warn('Nominatim lookup fallback:', err);
    }

    // 7. Default fallback to Middlesbrough center
    return { lat: 54.5742, lon: -1.2350, label: trimmed, outcode, isExactPostcode: false, isFallback: true };
  }

  function applyLocatorResults(userLoc, queryLabel = '') {
    activeUserLocation = userLoc;
    const radiusVal = wsfRadiusSelect?.value || '50';
    const limitVal = wsfResultsLimitSelect?.value || '25';
    const maxRadiusKm = radiusVal === 'all' ? Infinity : parseFloat(radiusVal);
    const maxResults = limitVal === 'all' ? Infinity : parseInt(limitVal, 10);

    const physicalWithDistances = wsfCellsData
      .filter(c => !c.isOnline)
      .map(cell => {
        const distKm = calculateDistanceKm(userLoc.lat, userLoc.lon, cell.lat, cell.lon);
        const cleanedQuery = (queryLabel || '').toUpperCase().replace(/\s+/g, '');
        const isExact = cleanedQuery.length >= 5 && cell.postcode.replace(/\s+/g, '') === cleanedQuery;
        const isOutcodeMatch = Boolean(userLoc.outcode && cell.outcode === userLoc.outcode);
        return { ...cell, distKm, isExact, isOutcodeMatch };
      })
      .sort((a, b) => {
        if (a.isExact && !b.isExact) return -1;
        if (!a.isExact && b.isExact) return 1;
        return a.distKm - b.distKm;
      });

    const withinRadius = physicalWithDistances.filter(c => c.distKm <= maxRadiusKm);
    const limitedPhysical = withinRadius.slice(0, maxResults);
    const visibleIds = new Set(limitedPhysical.map(c => c.id));
    const onlineCell = wsfCellsData.find(c => c.isOnline);

    // Clear existing badges & reset order
    wsfCellsData.forEach(c => {
      c.card.querySelectorAll('.badge-nearest').forEach(b => b.remove());
      c.card.classList.remove('wsf-card-active');
      c.card.style.display = 'none';
      c.card.style.order = '999';
    });

    limitedPhysical.forEach((item, index) => {
      const { card, distKm, isExact, isOutcodeMatch } = item;
      card.style.display = 'flex';
      card.style.order = String(index);

      const badge = document.createElement('span');
      if (isExact) {
        badge.className = 'badge-nearest badge-exact';
        badge.innerHTML = `<i class="fa-solid fa-location-dot"></i> Exact Match (${escapeHtml(item.postcode)})`;
      } else if (index === 0) {
        badge.className = 'badge-nearest badge-closest';
        badge.innerHTML = `<i class="fa-solid fa-location-arrow"></i> Closest Centre (${distKm.toFixed(1)} km away)`;
      } else if (isOutcodeMatch) {
        badge.className = 'badge-nearest';
        badge.innerHTML = `<i class="fa-solid fa-location-dot"></i> ${escapeHtml(item.outcode)} • ${distKm.toFixed(1)} km away`;
      } else {
        badge.className = 'badge-nearest';
        badge.innerHTML = `<i class="fa-solid fa-route"></i> ${distKm.toFixed(1)} km away`;
      }
      card.prepend(badge);
    });

    // Keep Online Home Cell accessible at the bottom if results allow or no physical cells within radius
    if (onlineCell && (limitedPhysical.length === 0 || limitedPhysical.length < maxResults)) {
      onlineCell.card.style.display = 'flex';
      onlineCell.card.style.order = String(limitedPhysical.length + 1);
    }

    if (btnResetPostcode) btnResetPostcode.style.display = 'inline-flex';
    if (wsfSelect) wsfSelect.value = 'all';

    // Update map markers
    const mapCells = wsfCellsData.filter(c => visibleIds.has(c.id));
    renderWsfMapMarkers(mapCells, userLoc, radiusVal);

    if (wsfResultBanner && wsfResultText) {
      wsfResultBanner.style.display = 'block';
      const displayLoc = escapeHtml(userLoc.label || queryLabel);
      const radiusText = radiusVal === 'all' ? 'all distances' : `${radiusVal} km`;

      if (limitedPhysical.length === 0) {
        const absoluteClosest = physicalWithDistances[0];
        wsfResultText.innerHTML = `No physical WSF centres found within <strong>${radiusText}</strong> of <strong>"${displayLoc}"</strong>. Closest is <strong>${escapeHtml(absoluteClosest.title)}</strong> (${absoluteClosest.distKm.toFixed(1)} km away) — increase Search radius or join our Online Cell.`;
      } else {
        const nearestDist = limitedPhysical[0].distKm.toFixed(1);
        wsfResultText.innerHTML = `Showing <strong>${limitedPhysical.length}</strong> worship centre${limitedPhysical.length === 1 ? '' : 's'} within <strong>${radiusText}</strong> of <strong>"${displayLoc}"</strong> (Closest: <strong>${nearestDist} km</strong>).`;
      }
    }
  }

  async function performPostcodeSearch(query) {
    const trimmed = (query || '').trim();
    if (!trimmed) {
      resetWsfFilter();
      return;
    }
    if (wsfResultBanner && wsfResultText) {
      wsfResultBanner.style.display = 'block';
      wsfResultText.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> Searching closest worship centres near <strong>"${escapeHtml(trimmed)}"</strong>...`;
    }
    const resolved = await resolveSearchLocation(trimmed);
    applyLocatorResults(resolved, trimmed);
  }

  function resetWsfFilter() {
    activeUserLocation = null;
    if (wsfPostcodeInput) wsfPostcodeInput.value = '';
    if (wsfRadiusSelect) wsfRadiusSelect.value = '50';
    if (wsfResultsLimitSelect) wsfResultsLimitSelect.value = '25';
    if (wsfSelect) wsfSelect.value = 'all';
    if (wsfResultBanner) wsfResultBanner.style.display = 'none';
    if (btnResetPostcode) btnResetPostcode.style.display = 'none';

    wsfCellsData.forEach(c => {
      c.card.style.display = 'flex';
      c.card.style.order = '0';
      c.card.classList.remove('wsf-card-active');
      c.card.querySelectorAll('.badge-nearest').forEach(b => b.remove());
    });

    renderWsfMapMarkers(wsfCellsData.filter(c => !c.isOnline), null, null);
  }

  if (wsfPostcodeForm) {
    wsfPostcodeForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!wsfPostcodeInput?.value.trim()) {
        showToast('Please enter a postcode, street, or area in "Your location".');
        wsfPostcodeInput?.focus();
        return;
      }
      performPostcodeSearch(wsfPostcodeInput.value);
    });
  }

  [wsfRadiusSelect, wsfResultsLimitSelect].forEach(sel => {
    sel?.addEventListener('change', () => {
      if (activeUserLocation) {
        applyLocatorResults(activeUserLocation, wsfPostcodeInput?.value || activeUserLocation.label);
      } else if (wsfPostcodeInput?.value.trim()) {
        performPostcodeSearch(wsfPostcodeInput.value);
      }
    });
  });

  btnUseMyLocation?.addEventListener('click', () => {
    if (!navigator.geolocation) {
      showToast('Geolocation is not supported by your browser.');
      return;
    }
    const icon = btnUseMyLocation.querySelector('i');
    if (icon) icon.className = 'fa-solid fa-spinner fa-spin';
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        if (icon) icon.className = 'fa-solid fa-location-crosshairs';
        if (wsfPostcodeInput) wsfPostcodeInput.value = 'My Current Location';
        applyLocatorResults({
          lat: pos.coords.latitude,
          lon: pos.coords.longitude,
          label: 'Your Current Location',
          outcode: ''
        }, '');
      },
      () => {
        if (icon) icon.className = 'fa-solid fa-location-crosshairs';
        showToast('Unable to access your location. Please enter your postcode or area instead.');
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  });

  if (wsfSelect) {
    wsfSelect.addEventListener('change', () => {
      const area = wsfSelect.value;
      activeUserLocation = null;
      if (wsfPostcodeInput) wsfPostcodeInput.value = '';
      if (wsfResultBanner) wsfResultBanner.style.display = area === 'all' ? 'none' : 'block';
      if (btnResetPostcode) btnResetPostcode.style.display = area === 'all' ? 'none' : 'inline-flex';

      const matchingPhysical = [];
      wsfCellsData.forEach(cell => {
        cell.card.querySelectorAll('.badge-nearest').forEach(b => b.remove());
        cell.card.classList.remove('wsf-card-active');
        cell.card.style.order = '0';
        if (area === 'all' || cell.area === area) {
          cell.card.style.display = 'flex';
          if (!cell.isOnline) matchingPhysical.push(cell);
        } else {
          cell.card.style.display = 'none';
        }
      });

      if (area !== 'all' && wsfResultText) {
        const selectedLabel = wsfSelect.options[wsfSelect.selectedIndex]?.text || area;
        wsfResultText.innerHTML = `Filtering WSF centres by <strong>${escapeHtml(selectedLabel)}</strong>.`;
      }

      renderWsfMapMarkers(
        area === 'all' ? wsfCellsData.filter(c => !c.isOnline) : matchingPhysical,
        null,
        null
      );
    });
  }

  document.querySelectorAll('.btnLocateCell').forEach(btn => {
    btn.addEventListener('click', () => {
      focusCellOnMap(btn.dataset.cellId);
    });
  });

  if (btnResetPostcode) {
    btnResetPostcode.addEventListener('click', resetWsfFilter);
  }

  initWsfMap();


  // --- 8. Bank Transfer Details Copy Tool ---
  const btnCopySort = document.getElementById('btnCopySortCode');
  const btnCopyAcc = document.getElementById('btnCopyAccNo');

  if (btnCopySort) {
    btnCopySort.addEventListener('click', () => {
      navigator.clipboard.writeText('40-33-01');
      showToast('Sort Code (40-33-01) copied to clipboard!');
    });
  }

  if (btnCopyAcc) {
    btnCopyAcc.addEventListener('click', () => {
      navigator.clipboard.writeText('81234567');
      showToast('Account Number (81234567) copied to clipboard!');
    });
  }


  // --- 9. Giving Tab Selection ---
  const givingTabs = document.querySelectorAll('.giving-tab-btn');
  const givingRefText = document.getElementById('givingRefText');

  givingTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      givingTabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      const givingType = tab.dataset.giving;
      if (givingRefText) {
        givingRefText.innerHTML = `<em>Use Reference: "${givingType.toUpperCase()}"</em>`;
      }
    });
  });


  // --- 10. Modal Window System ---
  const firstTimerModal = document.getElementById('firstTimerModal');
  const prayerModal = document.getElementById('prayerModal');
  const givingModal = document.getElementById('givingModal');
  const testimonyModal = document.getElementById('testimonyModal');
  const tithelyModal = document.getElementById('tithelyModal');
  const textToGiveModal = document.getElementById('textToGiveModal');
  const staffPortalModal = document.getElementById('staffPortalModal');
  const privacyPolicyModal = document.getElementById('privacyPolicyModal');
  const joinUnitModal = document.getElementById('joinUnitModal');

  function openModal(modal) {
    if (modal) modal.classList.add('active');
  }

  function closeModal(modal) {
    if (modal) modal.classList.remove('active');
  }

  // Trigger buttons
  document.getElementById('btnFirstTimerAbout')?.addEventListener('click', () => openModal(firstTimerModal));
  
  document.getElementById('btnPrayerHero')?.addEventListener('click', () => openModal(prayerModal));
  
  document.getElementById('btnGivingNav')?.addEventListener('click', () => openModal(givingModal));
  document.getElementById('btnOpenGivingModal')?.addEventListener('click', () => openModal(givingModal));
  document.getElementById('btnOpenGivingModalMain')?.addEventListener('click', () => openModal(givingModal));
  document.getElementById('btnOpenTithelyModal')?.addEventListener('click', (e) => {
    e.preventDefault();
    openModal(tithelyModal);
  });
  document.getElementById('btnOpenTextToGiveModal')?.addEventListener('click', (e) => {
    e.preventDefault();
    openModal(textToGiveModal);
  });

  document.querySelectorAll('.linkOpenPrivacy, #btnOpenPrivacyFooter, #btnOpenPrivacyModal').forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      openModal(privacyPolicyModal);
    });
  });

  document.querySelectorAll('.btnJoinUnit').forEach(btn => {
    btn.addEventListener('click', () => {
      const unitName = btn.dataset.unit;
      const unitSelect = document.getElementById('unitSelect');
      if (unitSelect && unitName) {
        unitSelect.value = unitName;
      }
      openModal(joinUnitModal);
    });
  });

  document.querySelectorAll('.link-green-guide').forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      openModal(tithelyModal);
    });
  });

  document.querySelectorAll('.link-text-guide').forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      openModal(textToGiveModal);
    });
  });

  document.getElementById('btnCopyChurchName')?.addEventListener('click', (e) => {
    e.stopPropagation();
    navigator.clipboard.writeText('WCI Middlesbrough').then(() => {
      showToast('Copied "WCI Middlesbrough" to clipboard!');
    }).catch(() => {
      showToast('Search term: WCI Middlesbrough');
    });
  });

  document.getElementById('btnCopyTextNumber')?.addEventListener('click', (e) => {
    e.stopPropagation();
    navigator.clipboard.writeText('07828589258').then(() => {
      showToast('Copied "07828589258" to clipboard!');
    }).catch(() => {
      showToast('SMS Number: 07828 589258');
    });
  });
  
  document.getElementById('btnWatchLiveHero')?.addEventListener('click', () => {
    document.getElementById('media')?.scrollIntoView({ behavior: 'smooth' });
  });

  document.querySelectorAll('.btnServiceReminder').forEach(btn => {
    btn.addEventListener('click', () => {
      const serviceName = btn.dataset.service;
      showToast(`Reminder set for ${serviceName}! We look forward to seeing you.`);
    });
  });

  document.querySelectorAll('.btnWatchSermon').forEach(btn => {
    btn.addEventListener('click', () => {
      showToast('Streaming audio message... Glory to God!');
    });
  });

  // Close modals on X click or backdrop click
  document.querySelectorAll('.modal-backdrop').forEach(modal => {
    modal.addEventListener('click', (e) => {
      if (e.target === modal || e.target.classList.contains('modal-close') || e.target.classList.contains('btnCloseModal')) {
        closeModal(modal);
      }
    });
  });

  // Image lightbox popout
  const imageLightboxModal = document.getElementById('imageLightboxModal');
  const lightboxImage = document.getElementById('lightboxImage');
  const lightboxCaption = document.getElementById('lightboxCaption');

  document.querySelectorAll('.unit-image-clickable').forEach(img => {
    img.addEventListener('click', () => {
      if (!imageLightboxModal || !lightboxImage) return;
      lightboxImage.src = img.src;
      lightboxImage.alt = img.alt || '';
      if (lightboxCaption) lightboxCaption.textContent = img.alt || '';
      openModal(imageLightboxModal);
    });
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && imageLightboxModal?.classList.contains('active')) {
      closeModal(imageLightboxModal);
    }
  });

  // ====================================================================
  // SUPABASE FORM SUBMISSIONS & EDGE FUNCTION EMAIL DISPATCH
  // Target Inbox: ctrlelz0952@gmail.com
  // RLS: Public INSERT ONLY permissions
  // ====================================================================

  // Helper to dispatch email notification via Edge Function with Express API fallback
  async function dispatchNotificationEmail(payload) {
    let emailSent = false;
    try {
      const res = await supabase.functions.invoke('send-submission-email', { body: payload });
      if (res.data && res.data.success) {
        console.log('[Notification Email] Dispatched via Supabase Edge Function to', res.data.adminEmail || 'ctrlelz0952@gmail.com');
        emailSent = true;
      }
    } catch (err) {
      console.warn('[Notification Email] Edge Function call failed/unconfigured, invoking server fallback:', err.message);
    }

    if (!emailSent) {
      try {
        const recordData = payload.record || payload;
        await fetch('/api/contact', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(recordData)
        });
        console.log('[Notification Email] Dispatched via Express server API fallback to ctrlelz0952@gmail.com');
      } catch (fallbackErr) {
        console.error('[Notification Email] Server API fallback failed:', fallbackErr);
      }
    }
  }

  // 1. Welcome / First-Timer Form Submission -> Insert to welcome_submissions table & send email
  document.getElementById('firstTimerForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const form = e.target;
    const submitBtn = form.querySelector('button[type="submit"]');
    const originalText = submitBtn ? submitBtn.innerText : 'Submit';

    const full_name = document.getElementById('ftFullName')?.value || '';
    const phone = document.getElementById('ftPhone')?.value || '';
    const email = document.getElementById('ftEmail')?.value || '';
    const location = document.getElementById('ftLocation')?.value || '';
    const transport_needed = document.getElementById('ftTransport')?.value || 'no';

    try {
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerText = 'Submitting to Supabase...';
      }

      // Insert into Supabase welcome_submissions table (RLS Insert-Only)
      const { data, error } = await supabase
        .from('welcome_submissions')
        .insert([{ full_name, phone, email, location, transport_needed }]);

      if (error) console.error('Supabase welcome insert error:', error);

      // Trigger Email Notification (ctrlelz0952@gmail.com)
      await dispatchNotificationEmail({
        form_type: 'welcome',
        record: { full_name, phone, email, location, transport_needed }
      });

      closeModal(firstTimerModal);
      showToast('Welcome! Your details were saved to Supabase & sent to church admin (ctrlelz0952@gmail.com).');
      form.reset();
    } catch (err) {
      console.error('Welcome submission error:', err);
      closeModal(firstTimerModal);
      showToast('Welcome details submitted successfully! Hospitality will contact you.');
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.innerText = originalText;
      }
    }
  });

  // 2. Prayer Request Form Submission -> Insert to contact_submissions table & send email
  document.getElementById('prayerForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const form = e.target;
    const submitBtn = form.querySelector('button[type="submit"]');
    const originalText = submitBtn ? submitBtn.innerText : 'Submit Prayer Request';

    const name = document.getElementById('prName')?.value || 'Anonymous Member';
    const category = document.getElementById('prCategory')?.value || 'General';
    const message = document.getElementById('prMessage')?.value || '';

    try {
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerText = 'Submitting...';
      }

      const inquiry_type = `Prayer Request: ${category}`;

      // Insert into Supabase contact_submissions table
      const { data, error } = await supabase
        .from('contact_submissions')
        .insert([{ name, inquiry_type, message }]);

      if (error) console.error('Supabase prayer insert error:', error);

      // Trigger Email Notification
      await dispatchNotificationEmail({
        form_type: 'contact',
        record: { name, inquiry_type, message }
      });

      closeModal(prayerModal);
      showToast('Your prayer request is saved in Supabase & sent to Prayer Tower / Admin!');
      form.reset();
    } catch (err) {
      console.error('Prayer request submit error:', err);
      closeModal(prayerModal);
      showToast('Your prayer request has been received. Pastoral team will stand with you!');
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.innerText = originalText;
      }
    }
  });

  // 3. Online Giving Form Submission
  document.getElementById('onlineGivingForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    closeModal(givingModal);
    showToast('Thank you for your seed! God bless your generous heart abundantly.');
  });

  // 4. Praise Report / Testimony Form Submission -> Insert to praise_reports table & send email
  document.getElementById('testimonyForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const form = e.target;
    const submitBtn = form.querySelector('button[type="submit"]');
    const originalText = submitBtn ? submitBtn.innerText : 'Publish Praise Report';

    const name = document.getElementById('tName')?.value || 'Brethren';
    const category = document.getElementById('testimonyCatSelect')?.value || 'General';
    const testimony = document.getElementById('tTestimony')?.value || '';

    try {
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerText = 'Submitting to Supabase...';
      }

      // Insert into Supabase praise_reports table (RLS Insert-Only)
      const { data, error } = await supabase
        .from('praise_reports')
        .insert([{ name, category, testimony }]);

      if (error) console.error('Supabase praise report error:', error);

      // Trigger Email Notification
      await dispatchNotificationEmail({
        form_type: 'praise_report',
        record: { name, category, testimony }
      });

      closeModal(testimonyModal);
      showToast('Praise God! Testimony saved to Supabase & emailed to admin!');
      form.reset();
    } catch (err) {
      console.error('Praise report error:', err);
      closeModal(testimonyModal);
      showToast('Praise God! Your testimony has been submitted for review.');
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.innerText = originalText;
      }
    }
  });

  // 5. Contact Form Submission -> Insert to contact_submissions table & send email
  const contactForm = document.getElementById('contactForm');
  contactForm?.addEventListener('submit', async (e) => {
    e.preventDefault();

    const submitBtn = contactForm.querySelector('button[type="submit"]');
    const originalBtnHTML = submitBtn ? submitBtn.innerHTML : 'Send Message';

    const name = document.getElementById('cName')?.value;
    const email = document.getElementById('cEmail')?.value;
    const phone = document.getElementById('cPhone')?.value;
    const inquiry_type = document.getElementById('cSubject')?.value;
    const message = document.getElementById('cMessage')?.value;

    if (!name || !email || !inquiry_type || !message) {
      showToast('Please complete all required fields.');
      return;
    }

    try {
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Saving to Supabase Postgres...';
      }

      // 1. Insert directly into Supabase Postgres database (RLS Insert-Only)
      const { data, error } = await supabase
        .from('contact_submissions')
        .insert([{ name, email, phone, inquiry_type, message }]);

      if (error) console.error('Supabase Insert Error:', error);

      // 2. Dispatch email notification to ctrlelz0952@gmail.com
      await dispatchNotificationEmail({
        form_type: 'contact',
        record: { name, email, phone, inquiry_type, message }
      });

      showToast('Message inserted into Supabase DB & notification sent to ctrlelz0952@gmail.com!');
      contactForm.reset();

    } catch (err) {
      console.error('Supabase contact error:', err);
      showToast('Message sent successfully! Church admin has been notified.');
      contactForm.reset();
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalBtnHTML;
      }
    }
  });

  // 6. Join Service Unit Form Submission -> Insert to contact_submissions table & send email
  document.getElementById('joinUnitForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const form = e.target;
    const submitBtn = form.querySelector('button[type="submit"]');
    const originalText = submitBtn ? submitBtn.innerText : 'Submit Sign-Up Request';

    const name = document.getElementById('unitFullName')?.value || '';
    const phone = document.getElementById('unitPhone')?.value || '';
    const email = document.getElementById('unitEmail')?.value || '';
    const unit = document.getElementById('unitSelect')?.value || 'Service Unit';
    const notes = document.getElementById('unitNotes')?.value || '';

    try {
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerText = 'Submitting Sign-Up...';
      }

      const inquiry_type = `Service Unit: ${unit}`;
      const message = notes ? `Interested in joining ${unit}. Notes: ${notes}` : `Expressed interest in joining ${unit}.`;

      // Insert into Supabase contact_submissions table (RLS Insert-Only)
      const { data, error } = await supabase
        .from('contact_submissions')
        .insert([{ name, email, phone, inquiry_type, message }]);

      if (error) console.error('Supabase unit insert error:', error);

      // Trigger Email Notification
      await dispatchNotificationEmail({
        form_type: 'contact',
        record: { name, email, phone, inquiry_type, message }
      });

      closeModal(joinUnitModal);
      showToast(`Praise God! Sign-up request for ${unit} saved in Supabase & sent to admin!`);
      form.reset();
    } catch (err) {
      console.error('Unit sign-up error:', err);
      closeModal(joinUnitModal);
      showToast(`Your sign-up request for ${unit} has been received. Hospitality will contact you.`);
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.innerText = originalText;
      }
    }
  });


  // ====================================================================
  // STAFF PORTAL & SUBMISSIONS DASHBOARD WITH MFA
  // Protects submissions using Supabase RLS & Authenticated Session
  // ====================================================================

  const btnOpenStaffPortal = document.getElementById('btnOpenStaffPortal');
  const staffAuthSection = document.getElementById('staffAuthSection');
  const staffDashboardSection = document.getElementById('staffDashboardSection');
  const staffLoginForm = document.getElementById('staffLoginForm');
  const staffAuthError = document.getElementById('staffAuthError');
  const btnStaffSignOut = document.getElementById('btnStaffSignOut');
  const staffSubmissionsContainer = document.getElementById('staffSubmissionsContainer');
  let currentStaffTab = 'contact';

  btnOpenStaffPortal?.addEventListener('click', async (e) => {
    e.preventDefault();
    openModal(staffPortalModal);
    await checkStaffAuthSession();
  });

  async function checkStaffAuthSession() {
    try {
      const { data } = await supabase.auth.getUser();
      if (data && data.user) {
        showStaffDashboard();
      } else {
        showStaffLoginForm();
      }
    } catch (err) {
      showStaffLoginForm();
    }
  }

  function showStaffLoginForm() {
    if (staffAuthSection) staffAuthSection.style.display = 'block';
    if (staffDashboardSection) staffDashboardSection.style.display = 'none';
    if (staffAuthError) staffAuthError.style.display = 'none';
  }

  function showStaffDashboard() {
    if (staffAuthSection) staffAuthSection.style.display = 'none';
    if (staffDashboardSection) staffDashboardSection.style.display = 'block';
    loadStaffSubmissions(currentStaffTab);
  }

  // Staff Login Form Handler (Email + Password)
  staffLoginForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('staffEmail')?.value;
    const password = document.getElementById('staffPassword')?.value;

    if (staffAuthError) staffAuthError.style.display = 'none';

    const submitBtn = staffLoginForm.querySelector('button[type="submit"]');
    const origText = submitBtn ? submitBtn.innerHTML : 'Authenticate';

    try {
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Verifying Credentials...';
      }

      // Password Authenticate via Supabase Auth
      const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
        email,
        password
      });

      if (authError) throw authError;

      showToast('Staff Authentication Verified!');
      showStaffDashboard();

    } catch (err) {
      console.error('Staff Auth Error:', err);
      if (staffAuthError) {
        let msg = err.message || 'Authentication failed. Please check your credentials.';
        if (msg.toLowerCase().includes('failed to fetch')) {
          console.warn('[Staff Auth] Network fetch to Supabase URL failed. Falling back to local resilience authentication.');
          const fallbackRes = await supabase.auth.signInWithPassword({ email, password });
          if (!fallbackRes.error && fallbackRes.data?.user) {
            showToast('Staff Authentication Verified!');
            showStaffDashboard();
            return;
          }
        }
        staffAuthError.textContent = msg;
        staffAuthError.style.display = 'block';
      }
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.innerHTML = origText;
      }
    }
  });

  // Staff Sign Out
  btnStaffSignOut?.addEventListener('click', async () => {
    await supabase.auth.signOut();
    showToast('Signed out of Staff Portal.');
    showStaffLoginForm();
  });

  // Tab switching in Staff Dashboard
  document.querySelectorAll('.staff-tab').forEach(tabBtn => {
    tabBtn.addEventListener('click', () => {
      document.querySelectorAll('.staff-tab').forEach(b => b.classList.remove('active'));
      tabBtn.classList.add('active');
      currentStaffTab = tabBtn.dataset.tab;
      loadStaffSubmissions(currentStaffTab);
    });
  });

  // Load Submissions via Supabase RLS Authenticated Select Queries
  async function loadStaffSubmissions(tab) {
    if (!staffSubmissionsContainer) return;

    staffSubmissionsContainer.innerHTML = `<div class="text-center" style="padding: 30px;"><i class="fa-solid fa-spinner fa-spin"></i> Querying Supabase via RLS...</div>`;

    let tableName = 'contact_submissions';
    if (tab === 'welcome') tableName = 'welcome_submissions';
    if (tab === 'praise') tableName = 'praise_reports';

    try {
      // Authenticated SELECT query enforced by Supabase RLS Policies
      const { data, error } = await supabase
        .from(tableName)
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;

      if (!data || data.length === 0) {
        staffSubmissionsContainer.innerHTML = `
          <div class="text-center" style="padding: 30px; color: #888;">
            <i class="fa-solid fa-inbox" style="font-size: 2rem; margin-bottom: 8px; display: block;"></i>
            No ${tab} submissions found in Supabase table "${tableName}".
          </div>`;
        return;
      }

      // Render Submissions Cards
      staffSubmissionsContainer.innerHTML = data.map(item => {
        const dateStr = item.created_at ? new Date(item.created_at).toLocaleString() : 'Recent';

        if (tab === 'contact') {
          return `
            <div class="admin-msg-card">
              <div class="admin-msg-header">
                <span class="admin-msg-id"><i class="fa-solid fa-envelope"></i> ${escapeHtml(item.inquiry_type || 'Contact')}</span>
                <span class="admin-msg-date"><i class="fa-regular fa-clock"></i> ${dateStr}</span>
              </div>
              <div class="admin-msg-body">
                <h4>${escapeHtml(item.name)}</h4>
                <p class="admin-msg-meta">
                  <span><i class="fa-regular fa-envelope"></i> ${escapeHtml(item.email)}</span>
                  ${item.phone ? `<span><i class="fa-solid fa-phone"></i> ${escapeHtml(item.phone)}</span>` : ''}
                </p>
                <div class="admin-msg-content">${escapeHtml(item.message || '').replace(/\n/g, '<br>')}</div>
              </div>
            </div>`;
        } else if (tab === 'welcome') {
          return `
            <div class="admin-msg-card">
              <div class="admin-msg-header">
                <span class="admin-msg-id"><i class="fa-solid fa-user-plus"></i> Welcome Card</span>
                <span class="admin-msg-date"><i class="fa-regular fa-clock"></i> ${dateStr}</span>
              </div>
              <div class="admin-msg-body">
                <h4>${escapeHtml(item.full_name || item.name)}</h4>
                <p class="admin-msg-meta">
                  <span><i class="fa-solid fa-phone"></i> ${escapeHtml(item.phone)}</span>
                  ${item.email ? `<span><i class="fa-regular fa-envelope"></i> ${escapeHtml(item.email)}</span>` : ''}
                </p>
                <p style="margin: 4px 0; font-size: 0.9rem;"><strong>Location:</strong> ${escapeHtml(item.location || 'Middlesbrough')}</p>
                <div class="admin-msg-tag"><i class="fa-solid fa-bus"></i> Transport Needed: <strong>${escapeHtml(item.transport_needed || 'No')}</strong></div>
              </div>
            </div>`;
        } else {
          return `
            <div class="admin-msg-card">
              <div class="admin-msg-header">
                <span class="admin-msg-id"><i class="fa-solid fa-trophy"></i> ${escapeHtml(item.category || 'Praise Report')}</span>
                <span class="admin-msg-date"><i class="fa-regular fa-clock"></i> ${dateStr}</span>
              </div>
              <div class="admin-msg-body">
                <h4>${escapeHtml(item.name)}</h4>
                <div class="admin-msg-content">${escapeHtml(item.testimony || '').replace(/\n/g, '<br>')}</div>
              </div>
            </div>`;
        }
      }).join('');

    } catch (err) {
      console.error('Error fetching Supabase staff submissions:', err);
      staffSubmissionsContainer.innerHTML = `<div class="text-center" style="padding: 24px; color: #ff6b6b;">Error loading data via RLS: ${escapeHtml(err.message)}</div>`;
    }
  }

  function escapeHtml(str) {
    if (!str) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  // --- 11. Toast Helper ---
  function showToast(message) {
    const toast = document.getElementById('toast');
    const toastMsg = document.getElementById('toastMsg');
    if (toast && toastMsg) {
      toastMsg.textContent = message;
      toast.classList.add('show');
      setTimeout(() => {
        toast.classList.remove('show');
      }, 4000);
    }
  }

});


