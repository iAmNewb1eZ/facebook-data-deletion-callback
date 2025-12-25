<template>
  <div class="page-wrapper">
    <div class="login-card">
      <div class="logo-section">
        <div class="icon-box">
          <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="#1877F2"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>
        </div>
        <h1>ยินดีต้อนรับ</h1>
        <p class="subtitle">กรุณาเข้าสู่ระบบเพื่อดำเนินการต่อ</p>
      </div>

      <div class="action-section">
        <button @click="loginWithFacebook" class="fb-button">
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="white"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>
          <span>เข้าสู่ระบบด้วย Facebook</span>
        </button>
      </div>

      <transition name="fade">
        <div v-if="userId" class="user-status">
          <p>เข้าสู่ระบบสำเร็จแล้ว</p>
          <small>ID: {{ userId }}</small>
        </div>
      </transition>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import axios from "axios";

const userId = ref(null);

onMounted(() => {
  window.fbAsyncInit = function () {
    FB.init({
      appId: "YOUR_FACEBOOK_APP_ID",
      cookie: true,
      xfbml: false,
      version: "v19.0",
    });
  };
  (function (d, s, id) {
    let js, fjs = d.getElementsByTagName(s)[0];
    if (d.getElementById(id)) return;
    js = d.createElement(s); js.id = id;
    js.src = "https://connect.facebook.net/en_US/sdk.js";
    fjs.parentNode.insertBefore(js, fjs);
  }(document, "script", "facebook-jssdk"));
});

const loginWithFacebook = () => {
  if (!window.FB) {
    alert("Facebook SDK ยังไม่พร้อมใช้งาน");
    return;
  }

  FB.login((response) => {
    if (response.authResponse) {
      const fbUserId = response.authResponse.userID;
      userId.value = fbUserId;
      axios.post("your_backend_url/auth/facebook", { user_id: fbUserId })
        .catch((err) => console.error("Error:", err));
    }
  }, { scope: "public_profile" });
};
</script>

<style scoped>
/* จัดวางกึ่งกลางหน้าจอแบบสมบูรณ์ */
.page-wrapper {
  display: flex;
  justify-content: center;
  align-items: center;
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  background: linear-gradient(135deg, #f0f2f5 0%, #e7e9ed 100%);
  font-family: 'Kanit', sans-serif;
}

/* กล่อง Login */
.login-card {
  background: white;
  padding: 48px 32px;
  border-radius: 20px;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.05);
  width: 100%;
  max-width: 380px;
  text-align: center;
  box-sizing: border-box;
}

.icon-box {
  margin-bottom: 20px;
}

h1 {
  font-size: 1.75rem;
  color: #1c1e21;
  margin: 0 0 8px 0;
  font-weight: 600;
}

.subtitle {
  color: #606770;
  font-size: 0.95rem;
  margin-bottom: 32px;
}

/* ปุ่ม Facebook */
.fb-button {
  background-color: #1877F2;
  color: white;
  border: none;
  border-radius: 8px;
  padding: 12px 24px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  width: 100%;
  transition: background-color 0.2s, transform 0.1s;
}

.fb-button:hover {
  background-color: #166fe5;
}

.fb-button:active {
  transform: scale(0.98);
}

/* สถานะเมื่อ Login แล้ว */
.user-status {
  margin-top: 24px;
  padding-top: 20px;
  border-top: 1px solid #ebedf0;
  color: #2e7d32;
}

.user-status p {
  margin: 0;
  font-weight: 500;
}

.user-status small {
  color: #8a8d91;
}

/* Animation */
.fade-enter-active {
  transition: opacity 0.5s ease;
}
.fade-enter-from {
  opacity: 0;
}
</style>