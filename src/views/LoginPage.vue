<template>
  <div class="login-page" :style="{ backgroundImage: `url(${bg})` }">
    
    <!-- Navbar -->
    <NavBar />

    <!-- Overlay -->
    <div class="overlay"></div>

    <!-- Content -->
    <div class="content">
      <h1>เข้าสู่ระบบ</h1>
      <p class="subtitle">เลือกช่องทางการเข้าสู่ระบบ</p>

      <!-- PSU Passport -->
      <div class="login-box passport" @click="goCourt">
        <div class="left-box">
          <img :src="passport" />
          <span>PSU Passport</span>
        </div>
        <span>›</span>
      </div>

      <!-- Outlook -->
      <div class="login-box outlook">
        <div class="left-box">
          <img :src="outlook" />
          <span>Medicine Mail</span>
        </div>
        <span>›</span>
      </div>

      <!-- ThaiID -->
      <div class="login-box thaiid">
        <div class="left-box">
          <img :src="thaiid" />
          <span>ThaiID</span>
        </div>
        <span>›</span>
      </div>
    </div>

    <!-- Footer -->
    <FooterSection />

  </div>
</template>

<script setup>
import bg from '../assets/login.png'
import passport from '../assets/psupassport.png'
import outlook from '../assets/outlook.png'
import thaiid from '../assets/thaiid.webp'

import NavBar from '../components/NavBar.vue'
import FooterSection from '../components/FooterSection.vue'

import { useRouter } from 'vue-router'

const router = useRouter()

const goCourt = () => {
  router.push('/court')
}
</script>

<style scoped>
.login-page {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background-size: cover;
  background-position: center;
  position: relative;
}

.overlay {
  pointer-events: none;
}

/* ✅ content ขยายเต็มพื้นที่ที่เหลือ และจัดกลางทั้งแนวนอนและแนวตั้ง */
.content {
  position: relative;
  z-index: 2;
  flex: 1;                    /* ขยายเต็มพื้นที่ระหว่าง navbar และ footer */
  display: flex;
  flex-direction: column;
  justify-content: center;    /* กลางแนวตั้ง */
  align-items: center;        /* กลางแนวนอน */
  text-align: center;
  padding: 40px 20px;
}

h1 {
  color: #1b5e20;
  font-size: 42px;
  margin-bottom: 10px;
}

.subtitle {
  margin-bottom: 20px;
}

.login-box {
  width: 360px;
  margin: 10px 0;             /* ✅ เปลี่ยนจาก auto เป็น 0 เพราะ parent ใช้ flex แล้ว */
  padding: 18px 25px;
  border-radius: 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: white;
  cursor: pointer;
  transition: 0.2s;
}

.login-box:hover {
  transform: scale(1.05);
}

.left-box {
  display: flex;
  align-items: center;
  gap: 12px;
}

.left-box img {
  width: 80px;
  height: 40px;
  object-fit: contain;
}

.passport { border: 2px solid #2e7d32; }
.outlook  { border: 2px solid #1565c0; }
.thaiid   { border: 2px solid #00897b; }
</style>