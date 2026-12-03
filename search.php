<?php
/**
 * search.php
 * ระบบค้นหารายการจากข้อมูลใน PHP Array (ไม่ใช้ฐานข้อมูล / ไม่ใช้ Framework)
 * รองรับการค้นหาจากชื่อแบบไม่ต้องพิมพ์ครบทั้งคำ (Partial Match) และรองรับภาษาไทย UTF-8
 *
 * โหมดการทำงาน:
 *   1. JSON API Mode: เมื่อเรียก ?format=json&type=places|trips|all&q=...
 *      ใช้สำหรับให้หน้า index.html เรียกค้นหาแบบ Real-time ผ่าน Vanilla JS fetch()
 *   2. Mobile-First HTML Page Mode: เมื่อเปิด search.php โดยตรงผ่านเบราว์เซอร์บน XAMPP
 *      แสดงช่องค้นหา (GET Form) และผลลัพธ์ในรูปแบบ Mobile-first UI
 */

declare(strict_types=1);

if (function_exists('mb_internal_encoding')) {
    mb_internal_encoding('UTF-8');
}

/**
 * แปลงอักขระพิเศษเพื่อป้องกัน XSS ก่อนแสดงผลใน HTML
 */
function e(string $value): string
{
    return htmlspecialchars($value, ENT_QUOTES, 'UTF-8');
}

/**
 * ชุดข้อมูลสถานที่ท่องเที่ยวในรูปแบบ PHP Array (ทดแทนฐานข้อมูลชั่วคราว)
 *
 * @return array<int, array<string, string>>
 */
function getTravelPlaces(): array
{
    return [
        [
            'id'          => 'cat-01',
            'name'        => 'วัดพระธาตุดอยสุเทพ',
            'province'    => 'เชียงใหม่',
            'category'    => 'วัด/ศาสนสถาน',
            'address'     => 'ต.สุเทพ อ.เมือง จ.เชียงใหม่',
            'description' => 'ปูชนียสถานคู่บ้านคู่เมืองเชียงใหม่ มีเจดีย์สีทองอร่าม',
            'note'        => 'แต่งกายสุภาพ ขึ้นบันไดนาคหรือนั่งรถรางไฟฟ้า',
            'image'       => 'assets/doi-suthep.jpg',
        ],
        [
            'id'          => 'cat-02',
            'name'        => 'คาเฟ่ในเมืองเชียงใหม่',
            'province'    => 'เชียงใหม่',
            'category'    => 'ร้านอาหาร/คาเฟ่',
            'address'     => 'ถ.นิมมานเหมินท์ อ.เมือง จ.เชียงใหม่',
            'description' => 'ร้านกาแฟ Specialty บรรยากาศสบาย เหมาะสำหรับพักผ่อน',
            'note'        => 'เปิดบริการ 08:00 - 18:00 น. มีที่จอดรถด้านหลังร้าน',
            'image'       => 'assets/chiangmai-cafe.jpg',
        ],
        [
            'id'          => 'cat-03',
            'name'        => 'ดอยอินทนนท์',
            'province'    => 'เชียงใหม่',
            'category'    => 'ธรรมชาติ/ภูเขา',
            'address'     => 'อ.จอมทอง จ.เชียงใหม่',
            'description' => 'ยอดเขาที่สูงที่สุดในประเทศไทย อากาศเย็นสบายตลอดปี',
            'note'        => 'ควรเตรียมเสื้อกันหนาวและเช็กสภาพอากาศก่อนเดินทาง',
            'image'       => 'assets/doi-suthep.jpg',
        ],
        [
            'id'          => 'cat-04',
            'name'        => 'ประตูท่าแพ',
            'province'    => 'เชียงใหม่',
            'category'    => 'แลนด์มาร์ก/ประวัติศาสตร์',
            'address'     => 'ถ.ท่าแพ อ.เมือง จ.เชียงใหม่',
            'description' => 'ประตูเมืองเก่าแก่และจุดถ่ายภาพยอดนิยมกลางเมืองเชียงใหม่',
            'note'        => 'ช่วงเย็นวันอาทิตย์มีถนนคนเดินท่าแพ',
            'image'       => 'assets/chiangmai-cafe.jpg',
        ],
        [
            'id'          => 'cat-05',
            'name'        => 'แหลมพรหมเทพ',
            'province'    => 'ภูเก็ต',
            'category'    => 'จุดชมวิว/ธรรมชาติ',
            'address'     => 'ต.ราไวย์ อ.เมืองภูเก็ต จ.ภูเก็ต',
            'description' => 'จุดชมวิวพระอาทิตย์ตกที่สวยที่สุดแห่งหนึ่งของจังหวัดภูเก็ต',
            'note'        => 'แนะนำให้เดินทางมาถึงก่อน 17:30 น. เพื่อจับจองมุมชมวิว',
            'image'       => 'assets/phuket-beach.jpg',
        ],
        [
            'id'          => 'cat-06',
            'name'        => 'หาดป่าตอง',
            'province'    => 'ภูเก็ต',
            'category'    => 'ธรรมชาติ/ชายหาด',
            'address'     => 'ต.ป่าตอง อ.กะทู้ จ.ภูเก็ต',
            'description' => 'ชายหาดยอดนิยม ทรายขาว น้ำทะเลใส กิจกรรมทางน้ำหลากหลาย',
            'note'        => 'เตรียมชุดว่ายน้ำ ครีมกันแดด และรองเท้าแตะ',
            'image'       => 'assets/longtail-beach.jpg',
        ],
        [
            'id'          => 'cat-07',
            'name'        => 'เกาะพีพี',
            'province'    => 'ภูเก็ต / กระบี่',
            'category'    => 'ธรรมชาติ/ทะเล',
            'address'     => 'ต.อ่าวนาง อ.เมือง จ.กระบี่ (เดินทางจากท่าเรือภูเก็ต)',
            'description' => 'หมู่เกาะทะเลอันดามัน น้ำใสสีมรกต เหมาะแก่การดำน้ำตื้น',
            'note'        => 'จองเรือสปีดโบ๊ตล่วงหน้าและพกถุงกันน้ำ',
            'image'       => 'assets/hero-beach.jpg',
        ],
        [
            'id'          => 'cat-08',
            'name'        => 'ถนนคนเดินภูเก็ต (หลาดใหญ่)',
            'province'    => 'ภูเก็ต',
            'category'    => 'ตลาด/ช้อปปิ้ง',
            'address'     => 'ถ.ถลาง ย่านเมืองเก่า จ.ภูเก็ต',
            'description' => 'ถนนคนเดินย่านตึกชิโนโปรตุกีส รวมอาหารพื้นเมืองและของฝาก',
            'note'        => 'เปิดเฉพาะวันอาทิตย์ เวลา 16:00 - 22:00 น.',
            'image'       => 'assets/longtail-beach.jpg',
        ],
        [
            'id'          => 'cat-09',
            'name'        => 'วัดพระศรีรัตนศาสดาราม (วัดพระแก้ว)',
            'province'    => 'กรุงเทพฯ',
            'category'    => 'วัด/ศาสนสถาน',
            'address'     => 'ถ.หน้าพระลาน แขวงพระบรมมหาราชวัง เขตพระนคร กรุงเทพฯ',
            'description' => 'พระอารามหลวงสำคัญคู่กรุงรัตนโกสินทร์ สถาปัตยกรรมวิจิตรงดงาม',
            'note'        => 'แต่งกายสุภาพ งดเสื้อแขนกุด กางเกงขาสั้น และรองเท้าแตะ',
            'image'       => 'assets/wat-arun.jpg',
        ],
        [
            'id'          => 'cat-10',
            'name'        => 'วัดอรุณราชวราราม',
            'province'    => 'กรุงเทพฯ',
            'category'    => 'วัด/ศาสนสถาน',
            'address'     => 'ถ.วังเดิม แขวงวัดอรุณ เขตบางกอกใหญ่ กรุงเทพฯ',
            'description' => 'พระปรางค์ริมแม่น้ำเจ้าพระยา จุดชมแสงยามเย็นอันโดดเด่น',
            'note'        => 'สามารถนั่งเรือข้ามฟากจากท่าเตียนได้สะดวก',
            'image'       => 'assets/wat-arun.jpg',
        ],
        [
            'id'          => 'cat-11',
            'name'        => 'ไอคอนสยาม (ICONSIAM)',
            'province'    => 'กรุงเทพฯ',
            'category'    => 'ช้อปปิ้ง/ไลฟ์สไตล์',
            'address'     => '299 ซ.เจริญนคร 5 แขวงคลองต้นไทร เขตคลองสาน กรุงเทพฯ',
            'description' => 'ศูนย์การค้าริมแม่น้ำเจ้าพระยา รวมโซนสุขสยามและร้านอาหารดัง',
            'note'        => 'เดินทางสะดวกด้วยรถไฟฟ้าสายสีทอง สถานีเจริญนคร',
            'image'       => 'assets/wat-arun.jpg',
        ],
        [
            'id'          => 'cat-12',
            'name'        => 'เอเชียทีค เดอะ ริเวอร์ฟรอนท์ (Asiatique)',
            'province'    => 'กรุงเทพฯ',
            'category'    => 'จุดเช็คอิน/ร้านอาหาร',
            'address'     => '2194 ถ.เจริญกรุง แขวงวัดพระยาไกร เขตบางคอแหลม กรุงเทพฯ',
            'description' => 'แหล่งท่องเที่ยวและร้านอาหารริมน้ำบรรยากาศยามค่ำคืน',
            'note'        => 'มีเรือรับส่งฟรีจากท่าเรือสาทร (BTS สะพานตากสิน)',
            'image'       => 'assets/wat-arun.jpg',
        ],
    ];
}

/**
 * ชุดข้อมูลแผนการท่องเที่ยวในรูปแบบ PHP Array (สอดคล้องกับรายการแผนในระบบ)
 *
 * @return array<int, array<string, mixed>>
 */
function getTravelTrips(): array
{
    return [
        [
            'id'               => 'trip-phuket',
            'name'             => 'เที่ยวภูเก็ต',
            'displayDateShort' => '10 - 12 ธ.ค. 2568',
            'displayDateFull'  => 'วันที่ 10 – 12 ธันวาคม 2568',
            'startDate'        => '2025-12-10',
            'endDate'          => '2025-12-12',
            'listThumb'        => 'assets/doi-suthep.jpg',
            'heroImage'        => 'assets/longtail-beach.jpg',
            'notes'            => 'เตรียมชุดว่ายน้ำและกล้องถ่ายรูป',
        ],
        [
            'id'               => 'trip-chiangmai',
            'name'             => 'เที่ยวเชียงใหม่',
            'displayDateShort' => '20 - 22 ธ.ค. 2568',
            'displayDateFull'  => 'วันที่ 20 – 22 ธันวาคม 2568',
            'startDate'        => '2025-12-20',
            'endDate'          => '2025-12-22',
            'listThumb'        => 'assets/hero-beach.jpg',
            'heroImage'        => 'assets/doi-suthep.jpg',
            'notes'            => 'เตรียมเสื้อกันหนาวและรองเท้าผ้าใบ',
        ],
        [
            'id'               => 'trip-bangkok',
            'name'             => 'เที่ยวกรุงเทพฯ',
            'displayDateShort' => '5 - 7 ก.พ. 2569',
            'displayDateFull'  => 'วันที่ 5 – 7 กุมภาพันธ์ 2569',
            'startDate'        => '2026-02-05',
            'endDate'          => '2026-02-07',
            'listThumb'        => 'assets/wat-arun.jpg',
            'heroImage'        => 'assets/wat-arun.jpg',
            'notes'            => 'พกร่มและแต่งกายสุภาพเข้าชมวัด',
        ],
    ];
}

/**
 * ตรวจสอบว่าชื่อรายการมีคำค้นบางส่วนตรงกันหรือไม่ (ไม่จำเป็นต้องพิมพ์ครบทั้งคำ, ไม่สนตัวพิมพ์เล็ก-ใหญ่)
 */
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

/**
 * กรองรายการใน PHP Array จากชื่อแบบ Partial Match
 *
 * @param array<int, array<string, mixed>> $items
 * @return array<int, array<string, mixed>>
 */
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

/**
 * เน้นคำที่ค้นพบในชื่อรายการอย่างปลอดภัยต่อ XSS
 */
function highlightNameHtml(string $name, string $query): string
{
    $trimmedQuery = trim($query);
    if ($trimmedQuery === '') {
        return e($name);
    }

    $tokens = preg_split('/\s+/u', $trimmedQuery, -1, PREG_SPLIT_NO_EMPTY);
    if ($tokens === false || $tokens === []) {
        return e($name);
    }

    // เรียงคำยาวก่อนเพื่อป้องกัน pattern ซ้อนทับกัน
    usort($tokens, static function (string $a, string $b): int {
        $lenA = function_exists('mb_strlen') ? mb_strlen($a, 'UTF-8') : strlen($a);
        $lenB = function_exists('mb_strlen') ? mb_strlen($b, 'UTF-8') : strlen($b);
        return $lenB <=> $lenA;
    });

    $escapedPatterns = array_map(static fn (string $t): string => preg_quote($t, '/'), $tokens);
    $regex = '/(' . implode('|', $escapedPatterns) . ')/iu';

    $parts = preg_split($regex, $name, -1, PREG_SPLIT_DELIM_CAPTURE | PREG_SPLIT_NO_EMPTY);
    if ($parts === false) {
        return e($name);
    }

    $html = '';
    foreach ($parts as $part) {
        if (preg_match($regex, $part) === 1) {
            $html .= '<mark class="search-match-mark">' . e($part) . '</mark>';
        } else {
            $html .= e($part);
        }
    }

    return $html;
}

// อ่านพารามิเตอร์ GET
$rawQuery = isset($_GET['q']) && is_string($_GET['q']) ? trim($_GET['q']) : '';
$query = function_exists('mb_substr') ? mb_substr($rawQuery, 0, 100, 'UTF-8') : substr($rawQuery, 0, 100);

$rawType = isset($_GET['type']) && is_string($_GET['type']) ? strtolower(trim($_GET['type'])) : 'all';
$allowedTypes = ['places', 'trips', 'all'];
$type = in_array($rawType, $allowedTypes, true) ? $rawType : 'all';

$format = isset($_GET['format']) && is_string($_GET['format']) ? strtolower(trim($_GET['format'])) : 'html';

$places = getTravelPlaces();
$trips  = getTravelTrips();

$results = [];
if ($type === 'places') {
    $results = searchItemsByName($places, $query, 'place');
} elseif ($type === 'trips') {
    $results = searchItemsByName($trips, $query, 'trip');
} else {
    $results = array_merge(
        searchItemsByName($trips, $query, 'trip'),
        searchItemsByName($places, $query, 'place')
    );
}

// โหมด JSON API สำหรับให้ index.html เรียกใช้ผ่าน fetch()
if ($format === 'json') {
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode([
        'ok'     => true,
        'source' => 'php-array',
        'type'   => $type,
        'query'  => $query,
        'count'  => count($results),
        'items'  => $results,
    ], JSON_UNESCAPED_UNICODE);
    exit;
}

$totalCatalogCount = count($places) + count($trips);
?>
<!DOCTYPE html>
<html lang="th">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
  <title>ค้นหารายการจาก PHP Array - Travel Planner</title>
  <link rel="stylesheet" href="css/style.css">
</head>
<body>
  <header class="prototype-desktop-bar">
    <div class="prototype-title-group">
      <span class="proto-badge">PHP ARRAY SEARCH</span>
      <span class="proto-app-name">Travel Planner System</span>
    </div>
    <div class="proto-nav-pills">
      <a class="proto-nav-pill" href="index.html" style="text-decoration: none;">← หน้าหลักแอป</a>
      <a class="proto-nav-pill active" href="search.php" style="text-decoration: none;">🔍 ค้นหา (PHP)</a>
    </div>
  </header>

  <main class="viewport-container">
    <div class="iphone-frame">
      <div class="iphone-dynamic-island">
        <div class="island-camera"></div>
        <div class="island-sensor"></div>
      </div>

      <div class="iphone-status-bar">
        <span class="status-time">9:41</span>
        <div class="status-icons">
          <svg class="status-svg" viewBox="0 0 24 24">
            <rect x="2" y="15" width="3" height="6" rx="1"/>
            <rect x="7" y="11" width="3" height="10" rx="1"/>
            <rect x="12" y="7" width="3" height="14" rx="1"/>
            <rect x="17" y="3" width="3" height="18" rx="1"/>
          </svg>
          <svg class="status-svg" viewBox="0 0 24 24">
            <path d="M12 18c.8 0 1.5.7 1.5 1.5S12.8 21 12 21s-1.5-.7-1.5-1.5S11.2 18 12 18zm-4.9-3.2c2.7-2.7 7.1-2.7 9.8 0l1.4-1.4c-3.5-3.5-9.1-3.5-12.6 0l1.4 1.4zm-2.8-2.8c4.3-4.3 11.2-4.3 15.5 0l1.4-1.4c-5-5-13.3-5-18.3 0l1.4 1.4z"/>
          </svg>
          <svg class="status-svg" viewBox="0 0 24 24">
            <rect x="2" y="6" width="17" height="12" rx="3" fill="none" stroke="currentColor" stroke-width="2"/>
            <rect x="4.5" y="8.5" width="11" height="7" rx="1.5"/>
            <path d="M21 10v4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
          </svg>
        </div>
      </div>

      <header class="screen-header">
        <div class="header-left">
          <a href="index.html" class="header-back-arrow" style="text-decoration: none;" aria-label="กลับหน้าหลัก">&lt;</a>
        </div>
        <h1 class="screen-header-title">ค้นหารายการท่องเที่ยว</h1>
        <div class="header-right">
          <span style="color: var(--primary); font-size: 1.2rem;">🔍</span>
        </div>
      </header>

      <div class="app-screen-body">
        <section class="screen-view active">
          <div class="trip-list-container">
            <form action="search.php" method="GET" class="php-search-form">
              <input type="hidden" name="type" value="<?php echo e($type); ?>">
              <div class="trip-list-search-wrap" style="margin-bottom: 10px;">
                <span class="trip-list-search-icon">🔍</span>
                <input
                  type="text"
                  id="php-search-input"
                  name="q"
                  class="trip-list-search-input"
                  value="<?php echo e($query); ?>"
                  placeholder="พิมพ์ชื่อบางส่วน เช่น ดอย, วัด, ภู..."
                  autocomplete="off"
                >
                <?php if ($query !== ''): ?>
                  <a href="search.php?type=<?php echo e($type); ?>" class="search-clear-btn" title="ล้างคำค้นหา">✕</a>
                <?php endif; ?>
              </div>

              <div class="php-search-type-pills">
                <a href="search.php?type=all&q=<?php echo e(urlencode($query)); ?>" class="php-type-pill <?php echo $type === 'all' ? 'active' : ''; ?>">ทั้งหมด (<?php echo $totalCatalogCount; ?>)</a>
                <a href="search.php?type=places&q=<?php echo e(urlencode($query)); ?>" class="php-type-pill <?php echo $type === 'places' ? 'active' : ''; ?>">สถานที่ (<?php echo count($places); ?>)</a>
                <a href="search.php?type=trips&q=<?php echo e(urlencode($query)); ?>" class="php-type-pill <?php echo $type === 'trips' ? 'active' : ''; ?>">แผนเที่ยว (<?php echo count($trips); ?>)</a>
              </div>

              <button type="submit" class="btn-primary-action" style="height: 42px; margin-top: 8px; margin-bottom: 12px;">
                <span>🔍</span>
                <span>ค้นหาจาก PHP Array</span>
              </button>
            </form>

            <div class="search-status-line">
              <?php if ($query !== ''): ?>
                พบ <strong><?php echo count($results); ?></strong> รายการ สำหรับคำว่า "<strong><?php echo e($query); ?></strong>"
              <?php else: ?>
                แสดงรายการทั้งหมด <strong><?php echo count($results); ?></strong> รายการ (ข้อมูลจาก PHP Array)
              <?php endif; ?>
            </div>

            <div class="trip-cards-stack">
              <?php if (empty($results)): ?>
                <div class="search-empty-card">
                  <div style="font-size: 2rem; margin-bottom: 6px;">🧭</div>
                  <p style="font-weight: 700; color: var(--navy-dark); margin-bottom: 4px;">ไม่พบรายการที่ตรงกับคำค้นหา</p>
                  <p style="font-size: 0.8rem; color: var(--text-muted);">ลองพิมพ์คำสั้น ๆ เช่น "ดอย", "วัด", "ภู", "เชียง" หรือ "icon"</p>
                </div>
              <?php else: ?>
                <?php foreach ($results as $item): ?>
                  <?php
                    $isTrip = ($item['itemType'] ?? '') === 'trip';
                    $thumb = $isTrip ? (string) ($item['listThumb'] ?? 'assets/doi-suthep.jpg') : (string) ($item['image'] ?? 'assets/doi-suthep.jpg');
                    $badgeText = $isTrip ? 'แผนเที่ยว' : (string) ($item['category'] ?? 'สถานที่');
                    $subLine = $isTrip
                        ? '📅 ' . (string) ($item['displayDateShort'] ?? '')
                        : '📍 ' . (string) ($item['province'] ?? '');
                    $descLine = $isTrip
                        ? (string) ($item['notes'] ?? '')
                        : (string) ($item['description'] ?? '');
                  ?>
                  <article class="trip-card-item php-search-card">
                    <img src="<?php echo e($thumb); ?>" alt="<?php echo e((string) ($item['name'] ?? '')); ?>" class="trip-card-thumb">
                    <div class="trip-card-main">
                      <div class="trip-card-top-row" style="gap: 6px; align-items: flex-start;">
                        <span class="trip-card-name" style="line-height: 1.3;"><?php echo highlightNameHtml((string) ($item['name'] ?? ''), $query); ?></span>
                        <span class="php-item-badge <?php echo $isTrip ? 'trip' : 'place'; ?>"><?php echo e($badgeText); ?></span>
                      </div>
                      <div class="trip-card-date-line" style="margin-bottom: 4px;">
                        <span><?php echo e($subLine); ?></span>
                      </div>
                      <?php if ($descLine !== ''): ?>
                        <p class="php-item-desc"><?php echo e($descLine); ?></p>
                      <?php endif; ?>
                    </div>
                  </article>
                <?php endforeach; ?>
              <?php endif; ?>
            </div>
          </div>
        </section>
      </div>

      <nav class="app-bottom-nav" aria-label="แถบนำทางหลัก">
        <a href="index.html" class="nav-tab-item" style="text-decoration: none;">
          <svg viewBox="0 0 24 24">
            <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
            <polyline points="9 22 9 12 15 12 15 22"/>
          </svg>
          <span>หน้าหลัก</span>
        </a>
        <a href="search.php" class="nav-tab-item active" style="text-decoration: none;">
          <svg viewBox="0 0 24 24">
            <circle cx="11" cy="11" r="8"/>
            <line x1="21" y1="21" x2="16.65" y2="16.65"/>
          </svg>
          <span>ค้นหา PHP</span>
        </a>
        <a href="index.html" class="nav-tab-item" style="text-decoration: none;">
          <svg viewBox="0 0 24 24">
            <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
            <circle cx="12" cy="10" r="3"/>
          </svg>
          <span>แผนเที่ยว</span>
        </a>
      </nav>

      <div class="iphone-home-bar-area">
        <div class="iphone-home-indicator"></div>
      </div>
    </div>
  </main>
</body>
</html>
