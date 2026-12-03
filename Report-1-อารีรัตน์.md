# Report-1: รายงานการเพิ่มระบบค้นหารายการจาก PHP Array (แบบไม่ต้องพิมพ์ครบทั้งคำ)

## 1. ผลการตรวจสอบโค้ดเดิมก่อนแก้ไข

จากการตรวจสอบไฟล์ทั้งหมดในโฟลเดอร์ `areerat-mb` ก่อนเริ่มแก้ไข พบสถานะของระบบเดิมดังนี้:

1. **ยังไม่มีข้อมูลในรูปแบบ PHP Array**
   - ไฟล์ `process_form.php` เดิมทำหน้าที่รับข้อมูลแบบ `POST` จากฟอร์มสร้างแผน (`form_type = "trip"`) และฟอร์มเพิ่มสถานที่ (`form_type = "place"`) เพื่อตรวจสอบความถูกต้องและแสดงผลเท่านั้น
   - ข้อมูลสถานที่และทริปตัวอย่างทั้งหมดเดิมอยู่ในไฟล์ฝั่ง Client (`js/mock-data.js`) ได้แก่ `INITIAL_MOCK_TRIPS` (3 แผน) และ `MOCK_PLACES_CATALOG` (4 สถานที่)
2. **ช่องค้นหาเดิมใน `index.html` และ `js/app.js`**
   - หน้า **3. เพิ่มสถานที่ (`#view-add-place`)**: มีช่อง `#screen3-search-input` แต่เมื่อพิมพ์คำค้นหา (`App.handlePlaceQuickSearch`) ระบบเดิมค้นหาจาก `MOCK_PLACES_CATALOG` ใน JavaScript และนำข้อมูลรายการแรกที่พบไปทับลงในฟอร์มทันที โดยไม่มีรายการผลลัพธ์ให้ผู้ใช้เลือก
   - หน้า **5. รายการแผนเที่ยว (`#view-trip-list`)**: มีช่อง `#trip-list-search` ที่กรองเฉพาะตัวแปร `this.state.trips` ใน JavaScript ยังไม่ได้ดึงผลค้นหาจาก PHP Array
   - โหมดเริ่มต้น **Side-by-Side ชุดที่ 2 (`#sidebyside-gallery-2`)** Phone 1: มีช่องค้นหา `"ค้นหาแผนเที่ยว..."` แต่ยังไม่ได้ผูกเหตุการณ์ค้นหา
3. **โครงสร้าง UI เดิม**: ออกแบบเป็น Mobile-first UI (`max-width: 390px` ภายใน `.iphone-frame`, โหมดโต้ตอบ และโหมด Side-by-Side) โดยมีไฟล์รูปภาพพร้อมใช้งานอยู่ใน `assets/` และเอกสารออกแบบใน `DESIGN.md` / `Requirements.md`

---

## 2. คำแนะนำและสิ่งที่เพิ่มเข้ามา (ไม่ใช้ฐานข้อมูล / ไม่ใช้ Framework)

เนื่องจากระบบเดิมยังไม่มี PHP Array สำหรับเก็บรายการให้ค้นหา จึงแนะนำให้เพิ่มชุดข้อมูล **PHP Array 2 ชุด** (สอดคล้องกับ `FR-08: ค้นหาสถานที่หรือแผน` ใน `DESIGN.md` และไฟล์รูปภาพจริงใน `assets/`) ลงในไฟล์ `search.php` โดยไม่ใช้ฐานข้อมูล:

1. **ชุดข้อมูลสถานที่ท่องเที่ยว (`getTravelPlaces()`) — 12 รายการ**
   - ครอบคลุมหมวดหมู่ตามความต้องการของระบบ ได้แก่ วัด/ศาสนสถาน, ร้านอาหาร/คาเฟ่, ธรรมชาติ/ภูเขา/ชายหาด/ทะเล, จุดชมวิว, ตลาด/ช้อปปิ้ง และจุดเช็คอิน
   - ตัวอย่างรายการใน PHP Array: `วัดพระธาตุดอยสุเทพ`, `คาเฟ่ในเมืองเชียงใหม่`, `ดอยอินทนนท์`, `ประตูท่าแพ`, `แหลมพรหมเทพ`, `หาดป่าตอง`, `เกาะพีพี`, `ถนนคนเดินภูเก็ต (หลาดใหญ่)`, `วัดพระศรีรัตนศาสดาราม (วัดพระแก้ว)`, `วัดอรุณราชวราราม`, `ไอคอนสยาม (ICONSIAM)`, `เอเชียทีค เดอะ ริเวอร์ฟรอนท์ (Asiatique)`
   - แต่ละรายการเก็บฟิลด์: `id`, `name`, `province`, `category`, `address`, `description`, `note`, `image`
2. **ชุดข้อมูลแผนการท่องเที่ยว (`getTravelTrips()`) — 3 รายการ**
   - สอดคล้องกับรายการแผนเที่ยวหลักในระบบ: `เที่ยวภูเก็ต`, `เที่ยวเชียงใหม่`, `เที่ยวกรุงเทพฯ`
3. **แนวทางการค้นหาแบบไม่ต้องพิมพ์ครบทั้งคำ (Partial Name Match)**
   - ใช้ `mb_stripos($itemName, $token, 0, 'UTF-8') !== false` ร่วมกับ `preg_split('/\s+/u', ...)` เพื่อให้ค้นหาจากชื่อบางส่วนได้ทั้งภาษาไทย (UTF-8) และภาษาอังกฤษแบบไม่สนตัวพิมพ์เล็ก-ใหญ่ (Case-insensitive) เช่น พิมพ์ `"ดอย"` จะพบทั้ง `"วัดพระธาตุดอยสุเทพ"` และ `"ดอยอินทนนท์"`, พิมพ์ `"icon"` จะพบ `"ไอคอนสยาม (ICONSIAM)"`
4. **ข้อเสนอแนะสำหรับต่อยอดในอนาคต (กรณีต้องการขยายต่อโดยยังไม่ใช้ฐานข้อมูล)**
   - สามารถเพิ่มข้อมูลหมวด **ที่พัก/โรงแรม** และ **งบประมาณโดยประมาณ (`estimated_budget`)** หรือ **เวลาเปิด-ปิด (`open_hours`)** ลงใน PHP Array ของ `search.php` ได้ทันที
   - หากมีหน้า PHP เพิ่มขึ้นในอนาคต สามารถแยกฟังก์ชัน `getTravelPlaces()` และ `getTravelTrips()` ออกไปไว้ในไฟล์ `data.php` แล้วใช้ `require_once` เพื่อแชร์ข้อมูลระหว่างหลายหน้าได้

---

## 3. รายชื่อไฟล์ที่เปลี่ยนแปลงและไฟล์ที่เพิ่มใหม่

| ไฟล์ | สถานะ | รายละเอียด |
| :--- | :--- | :--- |
| [search.php](file:///c:/xampp/htdocs/areerat-mb/search.php) | **สร้างใหม่** | เก็บข้อมูล PHP Array (`$places`, `$trips`), ฟังก์ชันค้นหาแบบ Partial Match (`mb_stripos`), โหมด JSON API (`?format=json`) สำหรับ `index.html` และหน้าค้นหา Mobile-first HTML (`GET Form`) |
| [index.html](file:///c:/xampp/htdocs/areerat-mb/index.html) | **แก้ไข** | เพิ่มปุ่ม/ลิงก์เข้าหน้า `search.php` ในแถบเครื่องมือและ Drawer, เพิ่มปุ่มล้างคำค้นหา `✕` และกล่องผลลัพธ์ `#place-search-results` ในหน้าเพิ่มสถานที่, เพิ่ม `#trip-list-search-status` ในหน้ารายการแผนเที่ยว และผูกการค้นหาให้ช่องค้นหาใน Side-by-Side ชุดที่ 2 |
| [js/app.js](file:///c:/xampp/htdocs/areerat-mb/js/app.js) | **แก้ไข** | ปรับ `handlePlaceQuickSearch`, `filterTripList` และเพิ่ม `filterSideBySideTrips` ให้เรียกค้นหาจาก `search.php` ผ่าน `fetch()` (พร้อมระบบป้องกัน Race condition, การป้องกัน XSS ด้วย `escapeHtml`, การไฮไลต์คำค้น และ Fallback เมื่อไม่ได้เปิดผ่าน Server) |
| [css/style.css](file:///c:/xampp/htdocs/areerat-mb/css/style.css) | **แก้ไข** | ปรับ padding ขวาของช่องค้นหาไม่ให้ซ้อนทับปุ่มล้างข้อความ และเพิ่มคลาส Mobile-first สำหรับรายการผลลัพธ์ ปุ่มล้างคำค้น ไฮไลต์คำค้นหา และแท็บเลือกประเภทใน `search.php` |
| [Report-1.md](file:///c:/xampp/htdocs/areerat-mb/Report-1.md) | **สร้างใหม่** | เอกสารสรุปการแก้ไข รายชื่อไฟล์ และขั้นตอนการทดสอบบน XAMPP |

> **หมายเหตุตามข้อจำกัด:** ไม่มีการลบไฟล์ใด ๆ และไม่แก้ไขไฟล์ที่ไม่เกี่ยวข้อง (`process_form.php`, `README.md`, `Requirements.md`, `DESIGN.md`, `js/mock-data.js`, `js/validation.js`, `serve.ps1`, โฟลเดอร์ `docs/` และ `assets/`)

---

## 4. โค้ดที่แก้ไขและเพิ่มเติม

### 4.1 ไฟล์ใหม่: `search.php` (ส่วน PHP Array และฟังก์ชันค้นหาแบบไม่ครบคำ)

```php
function matchesPartialName(string $itemName, string $query): bool
{
    $trimmedQuery = trim($query);
    if ($trimmedQuery === '') {
        return true;
    }

    $tokens = preg_split('/\s+/u', $trimmedQuery, -1, PREG_SPLIT_NO_EMPTY);
    if ($tokens === false || $tokens === []) {
        return true;
    }

    foreach ($tokens as $token) {
        $found = function_exists('mb_stripos')
            ? mb_stripos($itemName, $token, 0, 'UTF-8') !== false
            : stripos($itemName, $token) !== false;

        if (!$found) {
            return false;
        }
    }

    return true;
}

function searchItemsByName(array $items, string $query, string $itemType): array
{
    $matched = [];
    foreach ($items as $item) {
        $name = (string) ($item['name'] ?? '');
        if (matchesPartialName($name, $query)) {
            $item['itemType'] = $itemType;
            $matched[] = $item;
        }
    }

    return $matched;
}
```

### 4.2 ไฟล์ที่แก้ไข: `index.html`

1. **เพิ่มลิงก์เปิดหน้า `search.php` ใน Toolbar ด้านบนและ Drawer Menu:**
```html
<a class="proto-nav-pill" href="search.php" style="text-decoration: none;">🔍 ค้นหารายการ (PHP)</a>
```

2. **หน้า 3. เพิ่มสถานที่ (`#view-add-place`) — เพิ่มปุ่มล้างคำค้นและกล่องแสดงผลลัพธ์จาก PHP Array:**
```html
<!-- Top Search Bar -->
<div class="screen-3-search-bar">
  <span class="screen-3-search-icon">🔍</span>
  <input type="text" id="screen3-search-input" class="screen-3-search-input" placeholder="ค้นหาสถานที่ (พิมพ์ชื่อบางส่วน เช่น ดอย)" oninput="App.handlePlaceQuickSearch(this.value)" autocomplete="off">
  <button type="button" id="screen3-search-clear" class="search-clear-btn" onclick="App.clearPlaceSearch()" aria-label="ล้างคำค้นหา" hidden>✕</button>
</div>

<!-- Place Search Results from PHP Array -->
<div id="place-search-results" class="place-search-results" hidden></div>
```

3. **หน้า 5. รายการแผนเที่ยว (`#view-trip-list`) — เพิ่มปุ่มล้างคำค้นและแถบสถานะ:**
```html
<!-- Search Bar -->
<div class="trip-list-search-wrap">
  <span class="trip-list-search-icon">🔍</span>
  <input type="text" id="trip-list-search" class="trip-list-search-input" placeholder="ค้นหาแผนเที่ยว (พิมพ์ชื่อบางส่วน...)" oninput="App.filterTripList(this.value)" autocomplete="off">
  <button type="button" id="trip-list-search-clear" class="search-clear-btn" onclick="App.clearTripSearch()" aria-label="ล้างคำค้นหา" hidden>✕</button>
</div>
<div id="trip-list-search-status" class="search-status-line" hidden></div>
```

4. **Side-by-Side ชุดที่ 2 (Phone 1) — ผูกช่องค้นหา `#sbs-trip-list-search` กับ `App.filterSideBySideTrips(this.value)`:**
```html
<div class="trip-list-search-wrap">
  <span class="trip-list-search-icon">🔍</span>
  <input type="text" id="sbs-trip-list-search" class="trip-list-search-input" placeholder="ค้นหาแผนเที่ยว (พิมพ์ชื่อบางส่วน...)" oninput="App.filterSideBySideTrips(this.value)" autocomplete="off">
</div>
```

### 4.3 ไฟล์ที่แก้ไข: `js/app.js` (ส่วนสำคัญในการเรียกค้นหา PHP Array)

```js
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
```

*(รวมถึงฟังก์ชัน `renderTripList`, `filterTripList`, `clearTripSearch`, `focusTripListSearch`, `filterSideBySideTrips`, `renderPlaceSearchResults`, `selectSearchedPlace`, `clearPlaceSearch`, `escapeHtml`, `highlightMatch` และ `matchesLocalPartialName` ใน `js/app.js`)*

### 4.4 ไฟล์ที่แก้ไข: `css/style.css`

- ปรับ `padding: 10px 38px 10px 42px;` ใน `.screen-3-search-input` และ `padding: 10px 38px 10px 40px;` ใน `.trip-list-search-input`
- เพิ่มสไตล์ Mobile-first สำหรับ `.search-clear-btn`, `.search-status-line`, `.search-match-mark`, `.search-empty-card`, `.place-search-results`, `.place-result-item`, `.php-search-type-pills`, `.php-type-pill`, `.php-item-badge`, `.php-item-desc`

---

## 5. ขั้นตอนการทดสอบบน XAMPP

### การเตรียมความพร้อมก่อนทดสอบ
1. เปิด **XAMPP Control Panel** แล้วกด **Start** ที่บริการ **Apache** (ไม่ต้องเปิด MySQL เนื่องจากไม่ใช้ฐานข้อมูล)
2. ตรวจสอบว่าไฟล์โปรเจกต์อยู่ใน `C:\xampp\htdocs\areerat-mb\`
3. เปิดเว็บเบราว์เซอร์ (แนะนำ Chrome หรือ Edge และเปิดโหมดมือถือ Responsive `390x844` ใน DevTools เพื่อตรวจ Mobile-first UI)

---

### กรณีทดสอบที่ 1: ค้นหาชื่อสถานที่แบบไม่ครบคำในหน้า "เพิ่มสถานที่" (`index.html`)
- **ขั้นตอน:**
  1. เข้าที่ URL: `http://localhost/areerat-mb/` (หรือ `http://localhost/areerat-mb/index.html`)
  2. คลิกปุ่ม **"3. เพิ่มสถานที่"** บนแถบด้านบน (หรือเข้าจากเมนู *"ค้นหาสถานที่"* ในโหมดแอปพลิเคชัน)
  3. พิมพ์คำว่า **`ดอย`** ลงในช่องค้นหาด้านบน (`#screen3-search-input`) โดยไม่ต้องพิมพ์ชื่อเต็ม
- **ผลลัพธ์ที่คาดหวัง:**
  - กล่องผลลัพธ์ใต้ช่องค้นหาแสดงหัวข้อ **"พบ 2 รายการ จาก PHP Array"**
  - แสดงรายการ **`วัดพระธาตุดอยสุเทพ`** และ **`ดอยอินทนนท์`** พร้อมไฮไลต์คำว่า **`ดอย`**
  - เมื่อแตะเลือก **`ดอยอินทนนท์`** ช่องชื่อสถานที่ ที่อยู่ รายละเอียด และหมายเหตุในฟอร์มจะถูกเติมอัตโนมัติ และมี Toast แจ้งเตือนสีเขียว

---

### กรณีทดสอบที่ 2: ค้นหาแผนเที่ยวแบบไม่ครบคำในหน้า "แผนเที่ยวของฉัน" (`index.html`)
- **ขั้นตอน:**
  1. ทดสอบในโหมดเริ่มต้น **Side-by-Side ชุดที่ 2** (Phone 1: แผนเที่ยวของฉัน) โดยพิมพ์คำว่า **`ภู`** ลงในช่อง *"ค้นหาแผนเที่ยว..."*
  2. ลบคำค้นออก จากนั้นกดปุ่ม **"5. รายการแผนเที่ยว (ใหม่)"** เพื่อเข้าสู่โหมดโต้ตอบ (`#view-trip-list`)
  3. พิมพ์คำว่า **`เชียง`** ลงในช่องค้นหา `#trip-list-search`
- **ผลลัพธ์ที่คาดหวัง:**
  - ในโหมด Side-by-Side ชุดที่ 2 เมื่อพิมพ์ **`ภู`** จะแสดงเฉพาะการ์ด **`เที่ยวภูเก็ต`** (อีก 2 การ์ดถูกซ่อน)
  - ในโหมดโต้ตอบ (`#view-trip-list`) เมื่อพิมพ์ **`เชียง`** แถบสถานะจะแสดง **`พบ 1 รายการ สำหรับ "เชียง" • PHP Array`** และแสดงเฉพาะการ์ด **`เที่ยวเชียงใหม่`** พร้อมไฮไลต์คำว่า **`เชียง`**

---

### กรณีทดสอบที่ 3: ทดสอบค้นหาไม่พบข้อมูล และการล้างคำค้นหา (`index.html`)
- **ขั้นตอน:**
  1. ที่หน้า **5. รายการแผนเที่ยว** (`#view-trip-list`) พิมพ์คำว่า **`พัทยา`** ลงในช่อง `#trip-list-search`
  2. สังเกตข้อความสถานะและการ์ดที่แสดง
  3. กดปุ่ม **`✕`** (ปุ่มล้างคำค้นหาด้านขวาของช่องค้นหา)
- **ผลลัพธ์ที่คาดหวัง:**
  - แถบสถานะแสดง **`พบ 0 รายการ สำหรับ "พัทยา" • PHP Array`**
  - แสดงกล่องข้อความ **`ไม่พบแผนการท่องเที่ยว`** และ **`ไม่พบชื่อแผนที่มีคำว่า "พัทยา"`**
  - เมื่อกดปุ่ม **`✕`** ช่องค้นหาจะว่างลง ปุ่ม `✕` ซ่อนตัว และรายการแผนเที่ยวทั้งหมด 3 รายการจะกลับมาแสดงครบเหมือนเดิม

---

### กรณีทดสอบที่ 4: ทดสอบค้นหาผ่านหน้า PHP โดยตรง (`search.php`) ทั้งภาษาไทยและอังกฤษ
- **ขั้นตอน:**
  1. เข้าที่ URL: `http://localhost/areerat-mb/search.php` (หรือคลิกปุ่ม **`🔍 ค้นหารายการ (PHP)`** จากหน้าแรก)
  2. พิมพ์คำว่า **`วัด`** แล้วกดปุ่ม **"🔍 ค้นหาจาก PHP Array"**
  3. ทดสอบพิมพ์คำว่า **`icon`** (ตัวพิมพ์เล็กทั้งหมด) ในช่องค้นหาแล้วกดค้นหาอีกครั้ง
- **ผลลัพธ์ที่คาดหวัง:**
  - เมื่อค้นหา **`วัด`**: URL เปลี่ยนเป็น `search.php?type=all&q=%E0%B8%A7%E0%B8%B1%E0%B8%94` แสดง **"พบ 3 รายการ สำหรับคำว่า "วัด""** ได้แก่ `วัดพระธาตุดอยสุเทพ`, `วัดพระศรีรัตนศาสดาราม (วัดพระแก้ว)` และ `วัดอรุณราชวราราม`
  - เมื่อค้นหา **`icon`**: แสดง **"พบ 1 รายการ สำหรับคำว่า "icon""** คือ **`ไอคอนสยาม (ICONSIAM)`** พิสูจน์ว่าค้นหาแบบไม่ครบคำและไม่สนตัวพิมพ์เล็ก-ใหญ่ได้ถูกต้อง

---

### กรณีทดสอบที่ 5: ตรวจสอบความปลอดภัย (XSS) และหน้าจอ Mobile-first
- **ขั้นตอน:**
  1. เข้าที่ `http://localhost/areerat-mb/search.php` แล้วพิมพ์ `<script>alert(1)</script>` ในช่องค้นหาแล้วกดค้นหา
  2. เปิด Developer Tools (F12) แล้วสลับเป็นมุมมองมือถือ `390 x 844` (iPhone) ทั้งใน `index.html` และ `search.php`
- **ผลลัพธ์ที่คาดหวัง:**
  - ระบบไม่รันสคริปต์ Alert ใด ๆ ข้อความถูก Escape เป็นตัวอักษรปกติอย่างปลอดภัย และแสดงข้อความไม่พบรายการ
  - หน้าจอแสดงผลแบบ Mobile-first พอดีกรอบ ไม่ล้นขอบแนวนอน ปุ่มและรายการผลลัพธ์กดใช้งานได้สะดวกบนหน้าจอมือถือ
