/**
 * js/app.js
 * แอปพลิเคชันระบบวางแผนท่องเที่ยว (Travel Planner Frontend Application)
 * ครอบคลุม UX/UI ตามภาพต้นแบบทั้ง 2 ชุด:
 * ชุดที่ 1:
 *   1. หน้าหลัก (Home)
 *   2. หน้าสร้างแผนเที่ยว (Create Trip Plan)
 *   3. เพิ่มหน้าสถานที่ (Add Place)
 *   4. หน้าจัดตารางการเดินทาง (Itinerary Schedule)
 * ชุดที่ 2 (ตามโจทย์ใหม่):
 *   1. หน้ารายการแผนเที่ยว (Trip List / แผนเที่ยวของฉัน)
 *   2. หน้ารายละเอียดแผนเที่ยว (Trip Detail)
 *   3. หน้าต่างยืนยันการลบแผนเที่ยว (Delete Confirmation Modal Dialog)
 */

const App = {
  // สถานะแอปพลิเคชัน (Application State)
  state: {
    trips: [],
    catalog: [],
    deletedTripIds: [],
    placeSearchResults: [],
    placeSearchTimer: null,
    placeSearchSeq: 0,
    tripSearchTimer: null,
    tripSearchSeq: 0,
    sbsTripSearchTimer: null,
    sbsTripSearchSeq: 0,
    currentTripId: 'trip-phuket', // Default เป็นเที่ยวภูเก็ตสำหรับหน้ารายละเอียด
    currentDayNumber: 1,
    editingPlaceId: null,
    activeView: 'home',
    viewMode: 'sidebyside-2',     // Default แสดงชุดที่ 2 ตามที่ผู้ใช้สั่งล่าสุด
    deleteTargetTripId: 'trip-chiangmai' // Default ชื่อทริปเชียงใหม่ตรงตามรูป 3
  },

  /**
   * เริ่มต้นการทำงานของระบบ (Initialize App)
   */
  init() {
    console.log("Travel Planner App Initialized.");

    // โหลดข้อมูลจำลอง
    if (typeof INITIAL_MOCK_TRIPS !== 'undefined') {
      this.state.trips = JSON.parse(JSON.stringify(INITIAL_MOCK_TRIPS));
    }
    if (typeof MOCK_PLACES_CATALOG !== 'undefined') {
      this.state.catalog = JSON.parse(JSON.stringify(MOCK_PLACES_CATALOG));
    }

    // ผูก Event Listeners
    this.bindEvents();

    // แสดงผลข้อมูลเริ่มต้น
    this.renderTripList();
    this.renderTripDetail('trip-phuket');
    this.renderItineraryTimeline();

    // ตั้งค่าโหมดเริ่มต้นเป็น sidebyside-2 (3 หน้าจอตามภาพใหม่)
    this.setViewMode('sidebyside-2');
  },

  /**
   * ผูกเหตุการณ์ต่าง ๆ (Bind Events)
   * หมายเหตุ: ปล่อยให้ฟอร์มส่งข้อมูลแบบ HTTP POST ไปยัง process_form.php โดยตรง
   * เพื่อให้ PHP ฝั่ง Server เป็นผู้ตรวจสอบข้อมูลและแสดงผล
   */
  bindEvents() {
    // ไม่ดัก e.preventDefault() บน #trip-create-form และ #place-add-form
    // เพื่อให้เบราว์เซอร์ส่งข้อมูลไปยัง action="process_form.php" ได้ตามปกติ
  },

  /**
   * สลับโหมดการแสดงผล
   * @param {string} mode 'interactive' | 'sidebyside-1' | 'sidebyside-2'
   */
  setViewMode(mode) {
    this.state.viewMode = mode;

    const btnInteractive = document.getElementById('btn-mode-interactive');
    const btnSideBySide1 = document.getElementById('btn-mode-sidebyside-1');
    const btnSideBySide2 = document.getElementById('btn-mode-sidebyside-2');

    const interactiveViewport = document.getElementById('interactive-viewport');
    const gallery1 = document.getElementById('sidebyside-gallery-1');
    const gallery2 = document.getElementById('sidebyside-gallery-2');

    // Reset buttons
    if (btnInteractive) btnInteractive.classList.remove('active');
    if (btnSideBySide1) btnSideBySide1.classList.remove('active');
    if (btnSideBySide2) btnSideBySide2.classList.remove('active');

    // Hide all viewports
    if (interactiveViewport) interactiveViewport.style.display = 'none';
    if (gallery1) gallery1.classList.remove('active');
    if (gallery2) gallery2.classList.remove('active');

    if (mode === 'sidebyside-1') {
      if (btnSideBySide1) btnSideBySide1.classList.add('active');
      if (gallery1) gallery1.classList.add('active');
    } else if (mode === 'sidebyside-2') {
      if (btnSideBySide2) btnSideBySide2.classList.add('active');
      if (gallery2) gallery2.classList.add('active');
    } else {
      if (btnInteractive) btnInteractive.classList.add('active');
      if (interactiveViewport) interactiveViewport.style.display = 'flex';
    }
  },

  /**
   * สลับมุมมองและโฟกัสหน้าจอใน Interactive Mode
   */
  focusScreen(viewId, param = null) {
    this.setViewMode('interactive');
    this.navigateTo(viewId, param);
  },

  /**
   * นำทางไปยังหน้าจอที่กำหนด
   * @param {string} viewId 'home' | 'create-plan' | 'add-place' | 'itinerary' | 'trip-list' | 'trip-detail'
   * @param {*} param ข้อมูลเพิ่มเติม เช่น tripId
   */
  navigateTo(viewId, param = null) {
    // ถ้าหน้าจอปัจจุบันคือ sidebyside แล้วกด navigation ให้สลับมา interactive
    if (this.state.viewMode !== 'interactive') {
      this.setViewMode('interactive');
    }

    // 1. ซ่อนทุก screen-view ใน interactive shell
    document.querySelectorAll('.app-screen-body .screen-view').forEach(view => {
      view.classList.remove('active');
    });

    // 2. แสดง view เป้าหมาย
    const target = document.getElementById(`view-${viewId}`);
    if (target) {
      target.classList.add('active');
    }

    this.state.activeView = viewId;

    // 3. จัดการข้อมูลเฉพาะหน้า
    if (viewId === 'trip-detail') {
      const tripId = param || this.state.currentTripId || 'trip-phuket';
      this.renderTripDetail(tripId);
    } else if (viewId === 'trip-list') {
      const tripSearchInput = document.getElementById('trip-list-search');
      const currentTripQuery = tripSearchInput ? tripSearchInput.value.trim() : '';
      if (currentTripQuery !== '') {
        this.filterTripList(currentTripQuery);
      } else {
        this.renderTripList();
      }
    } else if (viewId === 'itinerary') {
      this.renderItineraryTimeline();
    }

    // 4. อัปเดตส่วนหัวของหน้าจอ (Screen Header)
    this.updateHeader(viewId);

    // 5. อัปเดตแถบนำทางด้านล่าง (Bottom Nav)
    this.updateBottomNav(viewId);

    // 6. อัปเดตแถบเมนูด่วนด้านบน (Quick Nav Pills)
    this.updateQuickNavPills(viewId);

    // 7. เลื่อนขึ้นบนสุด
    const scrollBody = document.getElementById('app-scroll-body');
    if (scrollBody) scrollBody.scrollTop = 0;
  },

  /**
   * อัปเดต Header ของหน้าจอให้ตรงกับแต่ละหน้า
   */
  updateHeader(viewId) {
    const header = document.getElementById('app-screen-header');
    if (!header) return;

    if (viewId === 'home') {
      // หน้าหลัก: โลโก้ทางซ้าย, เมนูแฮมเบอร์เกอร์ทางขวา
      header.innerHTML = `
        <div class="header-left">
          <div class="home-brand-logo">
            <img src="assets/logo.svg" alt="Travel Planner" class="home-logo-img">
          </div>
        </div>
        <div class="header-right">
          <button class="header-hamburger-btn" onclick="App.openDrawer()" aria-label="เมนู">
            <span class="hamburger-line"></span>
            <span class="hamburger-line"></span>
            <span class="hamburger-line"></span>
          </button>
        </div>
      `;
    } else if (viewId === 'create-plan') {
      // หน้าสร้างแผนท่องเที่ยว
      header.innerHTML = `
        <div class="header-left">
          <button class="header-back-arrow" onclick="App.navigateTo('home')" aria-label="ย้อนกลับ">&lt;</button>
        </div>
        <h1 class="screen-header-title">สร้างแผนท่องเที่ยว</h1>
        <div class="header-right">
          <span class="header-airplane-icon">✈️</span>
        </div>
      `;
    } else if (viewId === 'add-place') {
      // หน้าเพิ่มสถานที่
      header.innerHTML = `
        <div class="header-left">
          <button class="header-back-arrow" onclick="App.navigateTo('itinerary')" aria-label="ย้อนกลับ">&lt;</button>
        </div>
        <h1 class="screen-header-title">เพิ่มสถานที่</h1>
        <div class="header-right">
          <span class="header-airplane-icon" style="opacity: 0.5;">✈️</span>
        </div>
      `;
    } else if (viewId === 'itinerary') {
      // หน้าจัดตารางการเดินทาง
      header.innerHTML = `
        <div class="header-left">
          <button class="header-back-arrow" onclick="App.navigateTo('home')" aria-label="ย้อนกลับ">&lt;</button>
        </div>
        <h1 class="screen-header-title">ตารางการเดินทาง</h1>
        <div class="header-right">
          <span class="header-airplane-icon">✈️</span>
        </div>
      `;
    } else if (viewId === 'trip-list') {
      // หน้ารายการแผนเที่ยว (แผนเที่ยวของฉัน)
      header.innerHTML = `
        <div class="header-left">
          <button class="header-back-arrow" onclick="App.navigateTo('home')" aria-label="ย้อนกลับ">&lt;</button>
        </div>
        <h1 class="screen-header-title">แผนเที่ยวของฉัน</h1>
        <div class="header-right">
          <button style="background: none; border: none; color: var(--primary); font-size: 1.25rem; cursor: pointer;" onclick="App.focusTripListSearch()" aria-label="ค้นหาแผนเที่ยว">🔍</button>
        </div>
      `;
    } else if (viewId === 'trip-detail') {
      // หน้ารายละเอียดแผนเที่ยว
      header.innerHTML = `
        <div class="header-left">
          <button class="header-back-arrow" onclick="App.navigateTo('trip-list')" aria-label="ย้อนกลับ">&lt;</button>
        </div>
        <h1 class="screen-header-title">รายละเอียดแผนเที่ยว</h1>
        <div class="header-right">
          <span style="font-size: 1.3rem;">🗺️</span>
        </div>
      `;
    }
  },

  /**
   * อัปเดตสถานะ Active ในแถบนำทางด้านล่าง
   */
  updateBottomNav(viewId) {
    const tabHome = document.getElementById('tab-home');
    const tabTripPlan = document.getElementById('tab-trip-plan');
    const tabSaved = document.getElementById('tab-saved');

    if (tabHome) tabHome.classList.remove('active');
    if (tabTripPlan) tabTripPlan.classList.remove('active');
    if (tabSaved) tabSaved.classList.remove('active');

    if (viewId === 'home') {
      if (tabHome) tabHome.classList.add('active');
    } else if (viewId === 'itinerary' || viewId === 'add-place' || viewId === 'create-plan' || viewId === 'trip-list' || viewId === 'trip-detail') {
      if (tabTripPlan) tabTripPlan.classList.add('active');
    }
  },

  /**
   * อัปเดตแถบปุ่มด่วนด้านบน (Quick Nav Pills)
   */
  updateQuickNavPills(viewId) {
    document.querySelectorAll('.proto-nav-pill').forEach(pill => {
      pill.classList.remove('active');
    });

    const pillMap = {
      'home': 'pill-nav-home',
      'create-plan': 'pill-nav-create-plan',
      'add-place': 'pill-nav-add-place',
      'itinerary': 'pill-nav-itinerary',
      'trip-list': 'pill-nav-trip-list',
      'trip-detail': 'pill-nav-trip-detail'
    };

    const targetPill = document.getElementById(pillMap[viewId]);
    if (targetPill) targetPill.classList.add('active');
  },

  /**
   * กดแท็บบันทึกในแถบนำทางด้านล่าง
   */
  navigateToSavedTrips() {
    const tabSaved = document.getElementById('tab-saved');
    document.querySelectorAll('.nav-tab-item').forEach(t => t.classList.remove('active'));
    if (tabSaved) tabSaved.classList.add('active');

    this.showToast('รายการที่บันทึกไว้', `แสดงรายการแผนท่องเที่ยวทั้งหมด ${this.state.trips.length} รายการ`, 'info');
  },

  /* =========================================================================
     1. หน้ารายการแผนเที่ยว (Trip List)
     ========================================================================= */

  /**
   * Render หน้ารายการแผนเที่ยว (รองรับการค้นหาจาก PHP Array แบบ Partial Match)
   */
  renderTripList(searchTerm = '', prefilteredTrips = null, sourceLabel = '') {
    const container = document.getElementById('trip-list-cards-container');
    if (!container) return;

    const trimmedTerm = (searchTerm || '').trim();
    const statusEl = document.getElementById('trip-list-search-status');

    let trips = Array.isArray(prefilteredTrips) ? prefilteredTrips : this.state.trips;
    if (prefilteredTrips === null && trimmedTerm !== '') {
      trips = trips.filter(t => this.matchesLocalPartialName(t.name, trimmedTerm));
    }

    if (statusEl) {
      if (trimmedTerm !== '') {
        const sourceSuffix = sourceLabel ? ` • ${this.escapeHtml(sourceLabel)}` : '';
        statusEl.innerHTML = `พบ <strong>${trips.length}</strong> รายการ สำหรับ "<strong>${this.escapeHtml(trimmedTerm)}</strong>"${sourceSuffix}`;
        statusEl.hidden = false;
      } else {
        statusEl.hidden = true;
        statusEl.textContent = '';
      }
    }

    if (trips.length === 0) {
      container.innerHTML = `
        <div class="search-empty-card">
          <div style="font-size: 2rem; margin-bottom: 6px;">🗺️</div>
          <p style="font-weight: 700; color: var(--navy-dark); margin-bottom: 4px;">ไม่พบแผนการท่องเที่ยว</p>
          ${trimmedTerm !== '' ? `<p style="font-size: 0.8rem; color: var(--text-muted);">ไม่พบชื่อแผนที่มีคำว่า "${this.escapeHtml(trimmedTerm)}"</p>` : ''}
        </div>
      `;
      return;
    }

    container.innerHTML = trips.map(t => {
      const safeId = this.escapeHtml(t.id);
      const safeThumb = this.escapeHtml(t.listThumb || 'assets/doi-suthep.jpg');
      const safeNameAttr = this.escapeHtml(t.name);
      const highlightedName = trimmedTerm !== '' ? this.highlightMatch(t.name, trimmedTerm) : safeNameAttr;
      const safeDate = this.escapeHtml(t.displayDateShort || t.startDate || '');

      return `
      <div class="trip-card-item" id="trip-card-${safeId}">
        <img src="${safeThumb}" alt="${safeNameAttr}" class="trip-card-thumb">
        <div class="trip-card-main">
          <div class="trip-card-top-row" onclick="App.navigateTo('trip-detail', '${safeId}')" style="cursor: pointer;">
            <span class="trip-card-name">${highlightedName}</span>
            <span class="trip-card-chevron">&gt;</span>
          </div>
          <div class="trip-card-date-line">
            <span>📅</span>
            <span>${safeDate}</span>
          </div>
          <div class="trip-card-actions-row">
            <button class="btn-trip-pill blue" onclick="App.navigateTo('trip-detail', '${safeId}')">
              <span>👁️</span>
              <span>ดู</span>
            </button>
            <button class="btn-trip-pill blue" onclick="App.navigateTo('create-plan')">
              <span>✏️</span>
              <span>แก้ไข</span>
            </button>
            <button class="btn-trip-pill red" onclick="App.confirmDeleteTrip('${safeId}')">
              <span>🗑️</span>
              <span>ลบ</span>
            </button>
          </div>
        </div>
      </div>
    `;
    }).join('');
  },

  /**
   * กรองค้นหาแผนเที่ยวแบบ Real-time จากข้อมูลใน PHP Array (search.php)
   */
  filterTripList(query) {
    const trimmed = (query || '').trim();
    const clearBtn = document.getElementById('trip-list-search-clear');
    if (clearBtn) clearBtn.hidden = trimmed === '';

    clearTimeout(this.state.tripSearchTimer);
    const seq = ++this.state.tripSearchSeq;

    if (trimmed === '') {
      this.renderTripList('');
      return;
    }

    this.state.tripSearchTimer = setTimeout(async () => {
      try {
        const data = await this.fetchPhpSearch('trips', trimmed);
        if (seq !== this.state.tripSearchSeq) return;

        // กรองรายการที่ผู้ใช้กดลบไปแล้วในเซสชันนี้ และรวมแผนที่สร้างใหม่ในหน่วยความจำ (ถ้ามี)
        const phpItems = data.items.filter(item => !this.state.deletedTripIds.includes(item.id));
        const phpIds = new Set(phpItems.map(item => item.id));
        const extraLocalTrips = this.state.trips.filter(
          t => !phpIds.has(t.id) && this.matchesLocalPartialName(t.name, trimmed)
        );

        this.renderTripList(trimmed, [...extraLocalTrips, ...phpItems], 'PHP Array');
      } catch (err) {
        if (seq !== this.state.tripSearchSeq) return;
        this.renderTripList(trimmed, null, 'โหมดออฟไลน์');
      }
    }, 150);
  },

  /**
   * ล้างคำค้นหาในหน้าแผนเที่ยวของฉัน
   */
  clearTripSearch() {
    const input = document.getElementById('trip-list-search');
    if (input) {
      input.value = '';
      input.focus();
    }
    this.filterTripList('');
  },

  /**
   * โฟกัสช่องค้นหาเมื่อกดไอคอนแว่นขยายบน Header หน้าแผนเที่ยวของฉัน
   */
  focusTripListSearch() {
    const input = document.getElementById('trip-list-search');
    if (input) {
      input.focus();
      input.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  },

  /**
   * กรองการ์ดแผนเที่ยวในโหมด Side-by-Side ชุดที่ 2 (Phone 1) ด้วย PHP Array
   */
  filterSideBySideTrips(query) {
    const trimmed = (query || '').trim();
    clearTimeout(this.state.sbsTripSearchTimer);
    const seq = ++this.state.sbsTripSearchSeq;

    const applyFilter = (matchedIds) => {
      const cards = document.querySelectorAll('#sbs-trip-cards-stack .trip-card-item');
      let visibleCount = 0;
      cards.forEach(card => {
        const tripId = card.getAttribute('data-trip-id');
        const show = matchedIds === null || matchedIds.has(tripId);
        card.style.display = show ? 'flex' : 'none';
        if (show) visibleCount++;
      });
      const emptyEl = document.getElementById('sbs-trip-empty');
      if (emptyEl) emptyEl.hidden = visibleCount > 0;
    };

    if (trimmed === '') {
      applyFilter(null);
      return;
    }

    this.state.sbsTripSearchTimer = setTimeout(async () => {
      try {
        const data = await this.fetchPhpSearch('trips', trimmed);
        if (seq !== this.state.sbsTripSearchSeq) return;
        applyFilter(new Set(data.items.map(item => item.id)));
      } catch (err) {
        if (seq !== this.state.sbsTripSearchSeq) return;
        const localIds = this.state.trips
          .filter(t => this.matchesLocalPartialName(t.name, trimmed))
          .map(t => t.id);
        applyFilter(new Set(localIds));
      }
    }, 150);
  },

  /* =========================================================================
     2. หน้ารายละเอียดแผนเที่ยว (Trip Detail)
     ========================================================================= */

  /**
   * Render หน้ารายละเอียดแผนเที่ยว (ตรงตามรูป 2)
   */
  renderTripDetail(tripId) {
    const container = document.getElementById('trip-detail-container');
    if (!container) return;

    const trip = this.state.trips.find(t => t.id === tripId) || this.state.trips[0];
    if (!trip) return;

    this.state.currentTripId = trip.id;

    // Render รายการตารางแต่ละวัน
    let daysHtml = '';
    if (trip.days && trip.days.length > 0) {
      daysHtml = trip.days.map(d => `
        <div class="detail-day-card">
          <div class="detail-day-header">
            <span>📅</span>
            <span>${d.title || ('วันที่ ' + d.dayNumber)}</span>
          </div>
          <div class="detail-day-body">
            ${d.places.map(p => `
              <div class="detail-place-row">
                <span class="detail-place-dot"></span>
                <span class="detail-place-time">${p.time}</span>
                <span class="detail-place-name">${p.name}</span>
              </div>
            `).join('')}
          </div>
        </div>
      `).join('');
    }

    container.innerHTML = `
      <!-- Hero Carousel Banner with Longtail boat -->
      <div class="detail-carousel-card">
        <img src="${trip.heroImage || 'assets/longtail-beach.jpg'}" alt="${trip.name}" class="detail-carousel-img">
      </div>

      <!-- Carousel Pagination Dots -->
      <div class="detail-carousel-dots">
        <span class="carousel-dot active"></span>
        <span class="carousel-dot"></span>
        <span class="carousel-dot"></span>
      </div>

      <!-- Title & Date -->
      <div class="detail-trip-name">${trip.name}</div>
      <div class="detail-date-line">
        <span>📅</span>
        <span>${trip.displayDateFull || trip.displayDateShort || trip.startDate}</span>
      </div>

      <!-- Itinerary Schedule Section -->
      <div class="detail-section-title">
        <span style="color: var(--primary);">📍</span>
        <span>ตารางการเดินทาง</span>
      </div>

      ${daysHtml}

      <!-- Notes Section -->
      <div class="detail-section-title">
        <span style="color: var(--primary);">📝</span>
        <span>หมายเหตุ</span>
      </div>
      <div class="detail-notes-card">
        ${trip.notes || 'เตรียมความพร้อมสำหรับการเดินทาง'}
      </div>

      <!-- Action Buttons Row -->
      <div class="detail-bottom-actions">
        <button class="btn-detail-edit" onclick="App.navigateTo('create-plan')">
          <span>✏️</span>
          <span>แก้ไขแผน</span>
        </button>
        <button class="btn-detail-delete" onclick="App.confirmDeleteTrip('${trip.id}')">
          <span>🗑️</span>
          <span>ลบแผน</span>
        </button>
      </div>

      <!-- Palm trees and beach graphic at bottom right -->
      <div class="detail-palm-footer">
        <img src="assets/palm-trees.svg" alt="Palm Trees Beach Graphic">
      </div>
    `;
  },

  /* =========================================================================
     3. หน้าต่างยืนยันการลบแผนเที่ยว (Delete Confirmation Modal Dialog)
     ========================================================================= */

  /**
   * เปิด Modal ยืนยันการลบแผนเที่ยว (ตรงตามรูป 3)
   */
  confirmDeleteTrip(tripId) {
    this.state.deleteTargetTripId = tripId;

    const trip = this.state.trips.find(t => t.id === tripId);
    const tripName = trip ? trip.name : 'ทริปเชียงใหม่';

    // ตั้งชื่อทริปที่จะลบใน modal
    const targetNameEl = document.getElementById('delete-modal-target-name');
    if (targetNameEl) {
      targetNameEl.textContent = tripName;
    }

    const modal = document.getElementById('delete-modal');
    if (modal) {
      modal.classList.add('active');
    }
  },

  /**
   * ปิด Modal ยืนยันการลบ
   */
  closeDeleteModal() {
    const modal = document.getElementById('delete-modal');
    if (modal) modal.classList.remove('active');
  },

  /**
   * ดำเนินการลบแผนเที่ยว
   */
  executeDeleteAction() {
    const tripId = this.state.deleteTargetTripId;
    if (tripId) {
      const trip = this.state.trips.find(t => t.id === tripId);
      const tripName = trip ? trip.name : 'แผนเที่ยว';

      // ลบออกจาก State
      if (!this.state.deletedTripIds.includes(tripId)) {
        this.state.deletedTripIds.push(tripId);
      }
      this.state.trips = this.state.trips.filter(t => t.id !== tripId);

      const searchInput = document.getElementById('trip-list-search');
      const currentQuery = searchInput ? searchInput.value.trim() : '';
      if (currentQuery !== '') {
        this.filterTripList(currentQuery);
      } else {
        this.renderTripList();
      }
      this.showToast('ลบแผนท่องเที่ยวเรียบร้อย', `ลบ "${tripName}" ออกจากระบบจำลองแล้ว`, 'danger');
    }

    this.closeDeleteModal();

    // ถ้ายืนยันลบใน Side-by-Side ชุดที่ 2 ให้สลับกลับไปยังหน้ารายการ
    if (this.state.activeView === 'trip-detail') {
      this.navigateTo('trip-list');
    }
  },

  /* =========================================================================
     ฟังก์ชันการทำงานอื่นๆ ของระบบ
     ========================================================================= */

  /**
   * บันทึกฟอร์มสร้างแผนท่องเที่ยวใหม่
   */
  handleTripCreateSubmit() {
    const nameInput = document.getElementById('input-trip-name');
    const startDateInput = document.getElementById('input-trip-start-date');
    const endDateInput = document.getElementById('input-trip-end-date');
    const descInput = document.getElementById('input-trip-desc');

    const name = nameInput ? nameInput.value.trim() : 'ทริปเชียงใหม่';
    const startDate = startDateInput ? startDateInput.value : '2025-12-20';
    const endDate = endDateInput ? endDateInput.value : '2025-12-21';
    const description = descInput ? descInput.value.trim() : '';

    if (!name) {
      this.showToast('กรอกข้อมูลไม่ครบ', 'กรุณาระบุชื่อแผนการเดินทาง', 'danger');
      if (nameInput) nameInput.focus();
      return;
    }

    // เพิ่มทริปใหม่ลงในรายการ
    const newTrip = {
      id: 'trip-' + Date.now().toString().slice(-4),
      name: name,
      displayDateShort: "20 - 22 ธ.ค. 2568",
      displayDateFull: "วันที่ 20 – 22 ธันวาคม 2568",
      startDate: startDate,
      endDate: endDate,
      listThumb: "assets/doi-suthep.jpg",
      heroImage: "assets/doi-suthep.jpg",
      notes: description || "เตรียมความพร้อมสำหรับการเดินทาง",
      days: [
        {
          dayNumber: 1,
          title: "วันที่ 1",
          places: [
            { time: "08:00", name: "วัดพระธาตุดอยสุเทพ" },
            { time: "10:30", name: "คาเฟ่ในเมืองเชียงใหม่" }
          ]
        }
      ]
    };

    this.state.trips.unshift(newTrip);
    this.renderTripList();

    this.showToast('สร้างแผนเที่ยวสำเร็จ', `สร้าง "${name}" เรียบร้อย พร้อมสำหรับจัดตารางการเดินทาง`, 'success');
    this.navigateTo('trip-list');
  },

  /**
   * บันทึกฟอร์มเพิ่มสถานที่
   */
  handlePlaceAddSubmit() {
    const nameInput = document.getElementById('input-place-name');
    const addressInput = document.getElementById('input-place-address');
    const descInput = document.getElementById('input-place-desc');
    const noteInput = document.getElementById('input-place-note');

    const name = nameInput ? nameInput.value.trim() : '';
    const address = addressInput ? addressInput.value.trim() : '';
    const desc = descInput ? descInput.value.trim() : '';
    const note = noteInput ? noteInput.value.trim() : '';

    if (!name) {
      this.showToast('กรอกข้อมูลไม่ครบ', 'กรุณาระบุชื่อสถานที่', 'danger');
      if (nameInput) nameInput.focus();
      return;
    }

    this.showToast('บันทึกสถานที่สำเร็จ', `เพิ่ม "${name}" ลงในตารางเที่ยวเรียบร้อย`, 'success');
    this.navigateTo('itinerary');
  },

  /**
   * สลับวันในหน้าจัดตารางการเดินทาง
   */
  switchItineraryDay(dayNum) {
    this.state.currentDayNumber = dayNum;
    const buttons = document.querySelectorAll('#itinerary-days-container .day-pill-btn');
    buttons.forEach((btn, idx) => {
      if (idx + 1 === dayNum) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
    });
    this.renderItineraryTimeline();
  },

  /**
   * Render Timeline ในหน้าตารางการเดินทาง
   */
  renderItineraryTimeline() {
    const container = document.getElementById('itinerary-timeline-list');
    if (!container) return;

    container.innerHTML = `
      <div class="timeline-entry">
        <div class="timeline-node-dot"></div>
        <div class="timeline-entry-card">
          <img src="assets/doi-suthep.jpg" alt="วัดพระธาตุดอยสุเทพ" class="timeline-entry-thumb">
          <div class="timeline-entry-body">
            <div class="timeline-entry-time">08:00 - 10:00</div>
            <div class="timeline-entry-title">วัดพระธาตุดอยสุเทพ</div>
            <div class="timeline-entry-actions">
              <button class="btn-timeline-edit"><span>✏️</span><span>แก้ไข</span></button>
              <button class="btn-timeline-delete" onclick="App.confirmDeleteTrip('trip-chiangmai')"><span>🗑️</span><span>ลบ</span></button>
            </div>
          </div>
        </div>
      </div>
      <div class="timeline-entry">
        <div class="timeline-node-dot"></div>
        <div class="timeline-entry-card">
          <img src="assets/chiangmai-cafe.jpg" alt="คาเฟ่ในเมืองเชียงใหม่" class="timeline-entry-thumb">
          <div class="timeline-entry-body">
            <div class="timeline-entry-time">10:30 - 12:00</div>
            <div class="timeline-entry-title">คาเฟ่ในเมืองเชียงใหม่</div>
            <div class="timeline-entry-actions">
              <button class="btn-timeline-edit"><span>✏️</span><span>แก้ไข</span></button>
              <button class="btn-timeline-delete" onclick="App.confirmDeleteTrip('trip-chiangmai')"><span>🗑️</span><span>ลบ</span></button>
            </div>
          </div>
        </div>
      </div>
    `;
  },

  /**
   * บันทึกตารางเที่ยว
   */
  saveItinerarySchedule() {
    this.showToast('บันทึกตารางเที่ยวเรียบร้อย', 'ตารางการเดินทางถูกจัดเก็บในหน่วยความจำ (โหมด Prototype)', 'success');
  },

  /**
   * จำลองเลือกพิกัด
   */
  simulatePickLocation() {
    const addressInput = document.getElementById('input-place-address');
    if (addressInput) addressInput.value = "18.8049° N, 98.9215° E (ดอยสุเทพ เชียงใหม่)";
    this.showToast('ระบุพิกัดสำเร็จ', 'ดึงตำแหน่งจากแผนที่ GPS: 18.8049° N, 98.9215° E', 'info');
  },

  /**
   * แปลงอักขระพิเศษ HTML เพื่อป้องกัน XSS
   */
  escapeHtml(value) {
    return String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  },

  /**
   * ตรวจสอบการค้นหาจากชื่อแบบไม่ต้องพิมพ์ครบทั้งคำ (Fallback เมื่อไม่มี PHP Server)
   */
  matchesLocalPartialName(itemName, query) {
    const trimmed = (query || '').trim();
    if (trimmed === '') return true;
    const lowerName = String(itemName || '').toLowerCase();
    const tokens = trimmed.split(/\s+/).filter(Boolean);
    return tokens.every(token => lowerName.includes(token.toLowerCase()));
  },

  /**
   * เน้นคำที่ตรงกับคำค้นหาในข้อความอย่างปลอดภัย
   */
  highlightMatch(text, query) {
    const rawText = String(text ?? '');
    const tokens = (query || '').trim().split(/\s+/).filter(Boolean);
    if (tokens.length === 0) return this.escapeHtml(rawText);

    const sortedTokens = [...tokens].sort((a, b) => b.length - a.length);
    const escapedPatterns = sortedTokens.map(t => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    const regex = new RegExp(`(${escapedPatterns.join('|')})`, 'gi');

    return rawText
      .split(regex)
      .filter(part => part !== '')
      .map(part => {
        const isMatch = sortedTokens.some(token => part.toLowerCase() === token.toLowerCase());
        return isMatch
          ? `<mark class="search-match-mark">${this.escapeHtml(part)}</mark>`
          : this.escapeHtml(part);
      })
      .join('');
  },

  /**
   * เรียกค้นหาข้อมูลจาก PHP Array ผ่าน search.php (JSON API)
   */
  async fetchPhpSearch(type, query) {
    const url = `search.php?format=json&type=${encodeURIComponent(type)}&q=${encodeURIComponent(query)}`;
    const response = await fetch(url, { headers: { 'Accept': 'application/json' } });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    const data = await response.json();
    if (!data || data.ok !== true || !Array.isArray(data.items)) {
      throw new Error('Invalid search response');
    }
    return data;
  },

  /**
   * ค้นหาสถานที่จากข้อมูลใน PHP Array แบบไม่ต้องพิมพ์ครบทั้งคำ (หน้าเพิ่มสถานที่)
   */
  handlePlaceQuickSearch(term) {
    const trimmed = (term || '').trim();
    const clearBtn = document.getElementById('screen3-search-clear');
    const resultsBox = document.getElementById('place-search-results');

    if (clearBtn) clearBtn.hidden = trimmed === '';

    clearTimeout(this.state.placeSearchTimer);
    const seq = ++this.state.placeSearchSeq;

    if (trimmed === '') {
      this.state.placeSearchResults = [];
      if (resultsBox) {
        resultsBox.hidden = true;
        resultsBox.innerHTML = '';
      }
      return;
    }

    this.state.placeSearchTimer = setTimeout(async () => {
      try {
        const data = await this.fetchPhpSearch('places', trimmed);
        if (seq !== this.state.placeSearchSeq) return;
        this.renderPlaceSearchResults(data.items, trimmed, 'PHP Array');
      } catch (err) {
        if (seq !== this.state.placeSearchSeq) return;
        const fallbackItems = this.state.catalog.filter(c => this.matchesLocalPartialName(c.name, trimmed));
        this.renderPlaceSearchResults(fallbackItems, trimmed, 'โหมดออฟไลน์');
      }
    }, 150);
  },

  /**
   * แสดงรายการผลลัพธ์การค้นหาสถานที่ใต้ช่องค้นหา
   */
  renderPlaceSearchResults(items, query, sourceLabel) {
    const resultsBox = document.getElementById('place-search-results');
    if (!resultsBox) return;

    this.state.placeSearchResults = items;

    if (items.length === 0) {
      resultsBox.innerHTML = `
        <div class="place-result-header">
          <span>ไม่พบสถานที่สำหรับ "${this.escapeHtml(query)}" (${this.escapeHtml(sourceLabel)})</span>
        </div>
        <div class="place-result-empty">
          ลองพิมพ์คำค้นสั้น ๆ เช่น "ดอย", "วัด", "หาด" หรือ "คาเฟ่"
        </div>
      `;
      resultsBox.hidden = false;
      return;
    }

    const itemsHtml = items.map((item, index) => `
      <button type="button" class="place-result-item" onclick="App.selectSearchedPlace(${index})">
        <img src="${this.escapeHtml(item.image || 'assets/doi-suthep.jpg')}" alt="${this.escapeHtml(item.name)}" class="place-result-thumb">
        <div class="place-result-info">
          <div class="place-result-title">${this.highlightMatch(item.name, query)}</div>
          <div class="place-result-meta">📍 ${this.escapeHtml(item.province || '')} • ${this.escapeHtml(item.category || '')}</div>
        </div>
        <span class="place-result-pick">เลือก</span>
      </button>
    `).join('');

    resultsBox.innerHTML = `
      <div class="place-result-header">
        <span>พบ <strong>${items.length}</strong> รายการ จาก ${this.escapeHtml(sourceLabel)}</span>
        <span class="place-result-hint">แตะเพื่อกรอกฟอร์ม</span>
      </div>
      <div class="place-result-list">${itemsHtml}</div>
    `;
    resultsBox.hidden = false;
  },

  /**
   * เลือกรายการสถานที่จากผลลัพธ์เพื่อเติมลงในฟอร์มเพิ่มสถานที่
   */
  selectSearchedPlace(index) {
    const match = this.state.placeSearchResults[index];
    if (!match) return;

    const nameInput = document.getElementById('input-place-name');
    const addressInput = document.getElementById('input-place-address');
    const descInput = document.getElementById('input-place-desc');
    const noteInput = document.getElementById('input-place-note');
    const resultsBox = document.getElementById('place-search-results');

    if (nameInput) nameInput.value = match.name || '';
    if (addressInput) addressInput.value = match.address || '';
    if (descInput) descInput.value = match.description || '';
    if (noteInput) noteInput.value = match.note || '';
    if (resultsBox) resultsBox.hidden = true;

    this.showToast('เลือกสถานที่สำเร็จ', `เติมข้อมูล "${match.name}" ลงในแบบฟอร์มแล้ว`, 'success');
  },

  /**
   * ล้างคำค้นหาในหน้าเพิ่มสถานที่
   */
  clearPlaceSearch() {
    const input = document.getElementById('screen3-search-input');
    if (input) {
      input.value = '';
      input.focus();
    }
    this.handlePlaceQuickSearch('');
  },

  /**
   * User Profile Modal
   */
  showUserProfile() {
    const modal = document.getElementById('user-profile-modal');
    if (modal) modal.classList.add('active');
  },
  closeUserProfile() {
    const modal = document.getElementById('user-profile-modal');
    if (modal) modal.classList.remove('active');
  },

  /**
   * Drawer Menu
   */
  openDrawer() {
    const drawer = document.getElementById('drawer-menu-backdrop');
    if (drawer) drawer.classList.add('active');
  },
  closeDrawer() {
    const drawer = document.getElementById('drawer-menu-backdrop');
    if (drawer) drawer.classList.remove('active');
  },

  /**
   * Toast notification
   */
  showToast(title, message, type = 'info') {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast ${type === 'danger' ? 'toast-danger' : (type === 'success' ? 'toast-warning' : '')}`;

    const icon = type === 'danger' ? '🗑️' : (type === 'success' ? '✅' : 'ℹ️');

    toast.innerHTML = `
      <div style="font-size: 1.25rem;">${icon}</div>
      <div style="flex: 1;">
        <div style="font-weight: 700; margin-bottom: 2px;">${title}</div>
        <div style="font-size: 0.775rem; opacity: 0.9;">${message}</div>
      </div>
    `;

    container.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transition = 'opacity 0.3s ease';
      setTimeout(() => toast.remove(), 300);
    }, 4000);
  }
};

// เริ่มต้นการทำงานเมื่อ DOM พร้อม
document.addEventListener('DOMContentLoaded', () => {
  App.init();
});
