/**
 * js/validation.js
 * จัดการตรวจสอบความถูกต้องของข้อมูลในแบบฟอร์ม (Form Validation)
 * รองรับข้อกำหนด NFR-04 (ความถูกต้องของข้อมูล) และคำแนะนำใน DESIGN.md
 */

const FormValidator = {
  /**
   * ล้างข้อความแจ้งเตือนความผิดพลาดทั้งหมดในฟอร์ม
   * @param {HTMLElement} formElement
   */
  clearErrors(formElement) {
    if (!formElement) return;
    const errorMessages = formElement.querySelectorAll('.form-error-msg');
    errorMessages.forEach(el => el.remove());

    const invalidInputs = formElement.querySelectorAll('.is-invalid');
    invalidInputs.forEach(el => el.classList.remove('is-invalid'));
  },

  /**
   * แสดงข้อความเตือนความผิดพลาดใต้ input
   * @param {HTMLElement} inputElement
   * @param {string} message
   */
  showError(inputElement, message) {
    if (!inputElement) return;
    inputElement.classList.add('is-invalid');

    // ตรวจสอบว่ามี error msg เดิมอยู่แล้วหรือไม่
    const existingMsg = inputElement.parentElement.querySelector('.form-error-msg');
    if (existingMsg) {
      existingMsg.textContent = message;
      return;
    }

    const msgSpan = document.createElement('span');
    msgSpan.className = 'form-error-msg';
    msgSpan.textContent = message;
    inputElement.parentElement.appendChild(msgSpan);
  },

  /**
   * ตรวจสอบฟอร์มสร้าง/แก้ไขแผนท่องเที่ยว (FR-04, NFR-04)
   * @param {Object} data { name, startDate, endDate, description }
   * @param {HTMLFormElement} formElement
   * @returns {boolean} valid หรือไม่
   */
  validateTripForm(data, formElement) {
    this.clearErrors(formElement);
    let isValid = true;

    // 1. ตรวจสอบชื่อแผนการเดินทาง
    const nameInput = formElement.querySelector('#trip-name');
    if (!data.name || data.name.trim() === '') {
      this.showError(nameInput, 'กรุณากรอกชื่อแผนการเดินทาง');
      isValid = false;
    } else if (data.name.trim().length < 3) {
      this.showError(nameInput, 'ชื่อแผนต้องมีความยาวอย่างน้อย 3 ตัวอักษร');
      isValid = false;
    }

    // 2. ตรวจสอบวันที่เริ่มต้น
    const startDateInput = formElement.querySelector('#trip-start-date');
    if (!data.startDate) {
      this.showError(startDateInput, 'กรุณาเลือกวันที่เริ่มต้นเดินทาง');
      isValid = false;
    }

    // 3. ตรวจสอบวันที่สิ้นสุด
    const endDateInput = formElement.querySelector('#trip-end-date');
    if (!data.endDate) {
      this.showError(endDateInput, 'กรุณาเลือกวันที่สิ้นสุดการเดินทาง');
      isValid = false;
    }

    // 4. เปรียบเทียบช่วงวันที่
    if (data.startDate && data.endDate) {
      const start = new Date(data.startDate);
      const end = new Date(data.endDate);

      if (end < start) {
        this.showError(endDateInput, 'วันที่สิ้นสุดต้องไม่ก่อนวันที่เริ่มต้น');
        isValid = false;
      }
    }

    return isValid;
  },

  /**
   * ตรวจสอบฟอร์มเพิ่ม/แก้ไขสถานที่ท่องเที่ยว (FR-01, FR-02, NFR-04)
   * @param {Object} data { name, address, timeStart, timeEnd, dayNumber }
   * @param {HTMLFormElement} formElement
   * @returns {boolean} valid หรือไม่
   */
  validatePlaceForm(data, formElement) {
    this.clearErrors(formElement);
    let isValid = true;

    // 1. ตรวจสอบชื่อสถานที่
    const nameInput = formElement.querySelector('#place-name');
    if (!data.name || data.name.trim() === '') {
      this.showError(nameInput, 'กรุณากรอกชื่อสถานที่ท่องเที่ยว');
      isValid = false;
    } else if (data.name.trim().length < 2) {
      this.showError(nameInput, 'ชื่อสถานที่ต้องมีความยาวอย่างน้อย 2 ตัวอักษร');
      isValid = false;
    }

    // 2. ตรวจสอบเวลาเริ่มต้น
    const timeStartInput = formElement.querySelector('#place-time-start');
    if (!data.timeStart) {
      this.showError(timeStartInput, 'กรุณาระบุเวลาเริ่มต้น');
      isValid = false;
    }

    // 3. ตรวจสอบเวลาสิ้นสุด
    const timeEndInput = formElement.querySelector('#place-time-end');
    if (!data.timeEnd) {
      this.showError(timeEndInput, 'กรุณาระบุเวลาสิ้นสุด');
      isValid = false;
    }

    // 4. เปรียบเทียบเวลา
    if (data.timeStart && data.timeEnd) {
      if (data.timeEnd <= data.timeStart) {
        this.showError(timeEndInput, 'เวลาสิ้นสุดต้องมากกว่าเวลาเริ่มต้น');
        isValid = false;
      }
    }

    // 5. ตรวจสอบการเลือกวัน
    const daySelect = formElement.querySelector('#place-day-select');
    if (daySelect && !data.dayNumber) {
      this.showError(daySelect, 'กรุณาเลือกวันเดินทาง');
      isValid = false;
    }

    return isValid;
  }
};
