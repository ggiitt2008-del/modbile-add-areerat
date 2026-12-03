<?php
/**
 * process_form.php
 * ตัวจัดการฟอร์มฝั่ง Server ด้วย Vanilla PHP (ไม่ใช้ Framework และยังไม่ใช้ฐานข้อมูล)
 * รองรับ 2 ฟอร์มจาก index.html:
 *   1. ฟอร์มสร้างแผนการเดินทาง (form_type = "trip")
 *   2. ฟอร์มเพิ่มสถานที่ (form_type = "place")
 */

declare(strict_types=1);

/**
 * ฟังก์ชันช่วยป้องกัน XSS (Cross-Site Scripting)
 * แปลงอักขระพิเศษ เช่น < > " ' & ก่อนนำไปแสดงใน HTML
 */
function e(string $value): string
{
    return htmlspecialchars($value, ENT_QUOTES, 'UTF-8');
}

/**
 * ฟังก์ชันตรวจสอบรูปแบบวันที่ให้ถูกต้องตามปฏิทิน (YYYY-MM-DD)
 */
function isValidDate(string $date): bool
{
    if ($date === '') {
        return false;
    }

    $dt = DateTime::createFromFormat('Y-m-d', $date);
    return $dt !== false && $dt->format('Y-m-d') === $date;
}

/**
 * ฟังก์ชันอ่านค่าจาก $_POST และตัดช่องว่างหัว-ท้าย
 */
function postValue(string $key): string
{
    if (!isset($_POST[$key]) || !is_string($_POST[$key])) {
        return '';
    }

    return trim($_POST[$key]);
}

// 1. ตรวจสอบว่าส่งข้อมูลมาด้วยเมธอด POST เท่านั้น
$isPostRequest = ($_SERVER['REQUEST_METHOD'] ?? '') === 'POST';

$errors = [];
$submittedData = [];
$formTitle = 'ผลการส่งข้อมูลฟอร์ม';
$formType = '';

if (!$isPostRequest) {
    $errors[] = 'กรุณาส่งข้อมูลผ่านแบบฟอร์มในหน้าแรก (ต้องใช้เมธอด POST)';
} else {
    $formType = postValue('form_type');

    if ($formType === 'trip') {
        $formTitle = 'ข้อมูลแผนการเดินทางที่ส่งมา';

        // รับค่าจากฟอร์มสร้างแผนเที่ยว
        $tripName  = postValue('trip_name');
        $startDate = postValue('start_date');
        $endDate   = postValue('end_date');
        $tripDesc  = postValue('trip_desc');

        // ตรวจสอบข้อมูลฝั่ง Server (Server-side Validation)
        if ($tripName === '') {
            $errors[] = 'กรุณาระบุชื่อแผนการเดินทาง';
        } elseif (mb_strlen($tripName, 'UTF-8') > 150) {
            $errors[] = 'ชื่อแผนการเดินทางต้องไม่เกิน 150 ตัวอักษร';
        }

        if (!isValidDate($startDate)) {
            $errors[] = 'รูปแบบวันที่เริ่มต้นไม่ถูกต้อง (ต้องเป็น YYYY-MM-DD)';
        }

        if (!isValidDate($endDate)) {
            $errors[] = 'รูปแบบวันที่สิ้นสุดไม่ถูกต้อง (ต้องเป็น YYYY-MM-DD)';
        }

        if (isValidDate($startDate) && isValidDate($endDate) && $endDate < $startDate) {
            $errors[] = 'วันที่สิ้นสุดต้องไม่น้อยกว่าวันที่เริ่มต้น';
        }

        if (mb_strlen($tripDesc, 'UTF-8') > 1000) {
            $errors[] = 'รายละเอียดเพิ่มเติมต้องไม่เกิน 1,000 ตัวอักษร';
        }

        if (empty($errors)) {
            $submittedData = [
                'ชื่อแผนการเดินทาง'   => $tripName,
                'วันที่เริ่มต้น'       => $startDate,
                'วันที่สิ้นสุด'        => $endDate,
                'รายละเอียดเพิ่มเติม' => $tripDesc !== '' ? $tripDesc : '(ไม่ได้ระบุ)',
            ];
        }
    } elseif ($formType === 'place') {
        $formTitle = 'ข้อมูลสถานที่ที่ส่งมา';

        // รับค่าจากฟอร์มเพิ่มสถานที่
        $placeName    = postValue('place_name');
        $placeAddress = postValue('place_address');
        $placeDesc    = postValue('place_desc');
        $placeNote    = postValue('place_note');

        // ตรวจสอบข้อมูลฝั่ง Server (Server-side Validation)
        if ($placeName === '') {
            $errors[] = 'กรุณาระบุชื่อสถานที่';
        } elseif (mb_strlen($placeName, 'UTF-8') > 150) {
            $errors[] = 'ชื่อสถานที่ต้องไม่เกิน 150 ตัวอักษร';
        }

        if (mb_strlen($placeAddress, 'UTF-8') > 255) {
            $errors[] = 'ที่อยู่ / พิกัดต้องไม่เกิน 255 ตัวอักษร';
        }

        if (mb_strlen($placeDesc, 'UTF-8') > 1000) {
            $errors[] = 'รายละเอียดต้องไม่เกิน 1,000 ตัวอักษร';
        }

        if (mb_strlen($placeNote, 'UTF-8') > 1000) {
            $errors[] = 'หมายเหตุต้องไม่เกิน 1,000 ตัวอักษร';
        }

        if (empty($errors)) {
            $submittedData = [
                'ชื่อสถานที่'      => $placeName,
                'ที่อยู่ / พิกัด'  => $placeAddress !== '' ? $placeAddress : '(ไม่ได้ระบุ)',
                'รายละเอียด'      => $placeDesc !== '' ? $placeDesc : '(ไม่ได้ระบุ)',
                'หมายเหตุ'        => $placeNote !== '' ? $placeNote : '(ไม่ได้ระบุ)',
            ];
        }
    } else {
        $errors[] = 'ไม่พบประเภทฟอร์มที่รองรับ (form_type ไม่ถูกต้อง)';
    }
}
?>
<!DOCTYPE html>
<html lang="th">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title><?php echo e($formTitle); ?> - Travel Planner</title>
  <link rel="stylesheet" href="css/style.css">
  <style>
    .php-result-page {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 24px 16px;
      background: #f1f5f9;
      font-family: inherit;
    }
    .php-result-card {
      width: 100%;
      max-width: 540px;
      background: #ffffff;
      border-radius: 18px;
      box-shadow: 0 10px 30px rgba(15, 23, 42, 0.08);
      padding: 28px;
      border: 1px solid #e2e8f0;
    }
    .php-result-badge {
      display: inline-block;
      padding: 5px 12px;
      border-radius: 999px;
      font-size: 0.82rem;
      font-weight: 600;
      margin-bottom: 12px;
    }
    .php-result-badge.success {
      background: #dcfce7;
      color: #166534;
    }
    .php-result-badge.error {
      background: #fee2e2;
      color: #991b1b;
    }
    .php-result-title {
      margin: 0 0 8px;
      font-size: 1.35rem;
      color: #0f172a;
    }
    .php-result-note {
      margin: 0 0 20px;
      font-size: 0.92rem;
      color: #475569;
      line-height: 1.5;
    }
    .php-error-list {
      margin: 0 0 20px;
      padding-left: 20px;
      color: #b91c1c;
      line-height: 1.7;
    }
    .php-data-table {
      width: 100%;
      border-collapse: collapse;
      margin-bottom: 22px;
    }
    .php-data-table th,
    .php-data-table td {
      text-align: left;
      padding: 10px 12px;
      border-bottom: 1px solid #e2e8f0;
      vertical-align: top;
      font-size: 0.95rem;
    }
    .php-data-table th {
      width: 38%;
      color: #475569;
      font-weight: 600;
      background: #f8fafc;
    }
    .php-data-table td {
      color: #0f172a;
      word-break: break-word;
    }
    .php-back-link {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      text-decoration: none;
      padding: 12px 20px;
      border-radius: 12px;
      background: #2a9d8f;
      color: #ffffff;
      font-weight: 600;
      transition: opacity 0.2s ease;
    }
    .php-back-link:hover {
      opacity: 0.9;
    }
  </style>
</head>
<body>
  <main class="php-result-page">
    <section class="php-result-card">
      <?php if (!empty($errors)): ?>
        <span class="php-result-badge error">ตรวจสอบข้อมูลไม่ผ่าน</span>
        <h1 class="php-result-title">ไม่สามารถประมวลผลข้อมูลได้</h1>
        <p class="php-result-note">พบข้อผิดพลาดจากการตรวจสอบข้อมูลฝั่ง Server กรุณาแก้ไขและลองใหม่อีกครั้ง:</p>
        <ul class="php-error-list">
          <?php foreach ($errors as $error): ?>
            <li><?php echo e($error); ?></li>
          <?php endforeach; ?>
        </ul>
      <?php else: ?>
        <span class="php-result-badge success">รับข้อมูลและตรวจสอบสำเร็จ</span>
        <h1 class="php-result-title"><?php echo e($formTitle); ?></h1>
        <p class="php-result-note">
          ข้อมูลด้านล่างผ่านการตรวจสอบฝั่ง Server เรียบร้อยแล้ว
          (หมายเหตุ: ระบบนี้ยังไม่ได้เชื่อมต่อฐานข้อมูล จึงแสดงผลข้อมูลที่ส่งมาเท่านั้น ไม่ได้บันทึกข้อมูลลงฐานข้อมูลจริง)
        </p>

        <table class="php-data-table">
          <tbody>
            <?php foreach ($submittedData as $label => $value): ?>
              <tr>
                <th><?php echo e($label); ?></th>
                <td><?php echo nl2br(e($value)); ?></td>
              </tr>
            <?php endforeach; ?>
          </tbody>
        </table>
      <?php endif; ?>

      <a href="index.html" class="php-back-link">← กลับไปหน้าแบบฟอร์ม</a>
    </section>
  </main>
</body>
</html>
