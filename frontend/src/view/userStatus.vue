<template>
  <div class="page-wrapper">
    <div class="card shadow-lg">
      <div class="card-body">
        <div class="header-section">
          <div class="icon-circle">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="32"
              height="32"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
              style="color: #3b82f6"
            >
              <polyline points="3 6 5 6 21 6"></polyline>
              <path
                d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"
              ></path>
              <line x1="10" y1="11" x2="10" y2="17"></line>
              <line x1="14" y1="11" x2="14" y2="17"></line>
            </svg>
          </div>
          <h2 class="title">ตรวจสอบสถานะการลบ</h2>
          <p class="description">ระบุรหัสยืนยันเพื่อตรวจสอบข้อมูลของคุณ</p>
        </div>

        <div class="form-container">
          <input
            v-model="code"
            class="custom-input"
            placeholder="Confirmation Code"
            @keyup.enter="checkStatus"
          />
          <button
            @click="checkStatus"
            :disabled="!code || loading"
            class="submit-btn"
          >
            <span v-if="!loading">ตรวจสอบสถานะ</span>
            <div v-else class="spinner"></div>
          </button>
        </div>

        <transition name="slide-up">
          <div v-if="status" :class="['alert', statusType]">
            <span class="status-text">{{ status }}</span>
          </div>
        </transition>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from "vue";
import axios from "axios";

const code = ref("");
const status = ref("");
const loading = ref(false);
const statusType = ref("");

const checkStatus = async () => {
  if (!code.value) return;
  loading.value = true;
  status.value = "";

  try {
    const res = await axios.get(
      `your_backend_url/deletion-status/${code.value}`
    );
    if (res.data.deleted) {
      status.value = "ลบข้อมูลสำเร็จแล้ว";
      statusType.value = "success";
    } else {
      status.value = "กำลังดำเนินการ หรือไม่พบข้อมูล";
      statusType.value = "warning";
    }
  } catch (err) {
    status.value = "เกิดข้อผิดพลาดในการตรวจสอบ";
    statusType.value = "error";
  } finally {
    loading.value = false;
  }
};
</script>

<style scoped>
/* แก้ไขส่วนนี้เพื่อให้คลุมทั้งหน้าจอ */
.page-wrapper {
  display: flex;
  justify-content: center;
  align-items: center;

  /* ใช้ค่าเหล่านี้เพื่อให้มั่นใจว่าอยู่กลางจอ */
  position: fixed; /* หรือใช้ min-height: 100vh; แต่ fixed จะช่วยล็อกให้อยู่กลางจอแน่ๆ */
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;

  /* เลือกสีพื้นหลังให้เข้ากับหน้าเว็บของคุณ */
  background-color: #f1f5f9;
  margin: 0;
  z-index: 999; /* มั่นใจว่าอยู่หน้าสุด */
}

.card {
  background: white;
  width: 90%; /* ยืดหยุ่นตามมือถือ */
  max-width: 400px;
  border-radius: 24px;
  box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.15);
  padding: 40px 30px;

  /* เสริม: ป้องกันการเลื่อนไปมา */
  box-sizing: border-box;
}

.header-section {
  text-align: center;
  margin-bottom: 32px;
}

.icon-circle {
  background: #eff6ff;
  width: 64px;
  height: 64px;
  border-radius: 50%;
  display: flex;
  justify-content: center;
  align-items: center;
  margin: 0 auto 16px;
}

.title {
  font-size: 1.5rem;
  font-weight: 700;
  color: #1e293b;
  margin: 0 0 8px 0;
}

.description {
  color: #64748b;
  font-size: 0.95rem;
}

/* 3. ส่วนของ Input และปุ่ม */
.form-container {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.custom-input {
  width: 100%;
  padding: 14px 20px;
  border: 2px solid #e2e8f0;
  border-radius: 12px;
  font-size: 1rem;
  transition: all 0.2s;
  box-sizing: border-box;
}

.custom-input:focus {
  outline: none;
  border-color: #3b82f6;
  box-shadow: 0 0 0 4px rgba(59, 130, 246, 0.1);
}

.submit-btn {
  background: #3b82f6;
  color: white;
  padding: 14px;
  border: none;
  border-radius: 12px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: transform 0.1s, background 0.2s;
  display: flex;
  justify-content: center;
  align-items: center;
}

.submit-btn:hover {
  background: #2563eb;
}
.submit-btn:active {
  transform: scale(0.98);
}
.submit-btn:disabled {
  background: #94a3b8;
  cursor: not-allowed;
}

/* 4. สถานะ Alert */
.alert {
  margin-top: 24px;
  padding: 12px;
  border-radius: 10px;
  text-align: center;
  font-weight: 500;
}
.success {
  background: #dcfce7;
  color: #166534;
}
.warning {
  background: #fef9c3;
  color: #854d0e;
}
.error {
  background: #fee2e2;
  color: #991b1b;
}

/* Loading Animation */
.spinner {
  width: 20px;
  height: 20px;
  border: 3px solid rgba(255, 255, 255, 0.3);
  border-top-color: white;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}
@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

/* Transition */
.slide-up-enter-active,
.slide-up-leave-active {
  transition: all 0.3s ease-out;
}
.slide-up-enter-from {
  opacity: 0;
  transform: translateY(10px);
}
</style>
