<template>
  <div class="reserve-wrap" >
    <NavBar />
    <div class="main-content">
      <!-- Left Column -->
      <div class="left-col">
        <div class="page-title">
          <h1>Reserve Court</h1>
          <p class="sub">select a date and time slot</p>
        </div>

        <div class="info-card">
          <h3>Reserve Date</h3>
          <p class="note">Booking is only available for today</p>
          <div class="date-badge" :style="{ backgroundColor: todayColor }">
            <span>📅</span>
            <span>{{ formattedDate }}</span>
          </div>
          <p class="note muted">Advance booking not available.</p>
        </div>

        <div class="info-card">
          <h3>User Information</h3>
          <div class="user-row"><span>👤</span><span>{{ userName }}</span></div>
          <div class="user-row"><span>🖥️</span><span>{{ userDept }}</span></div>
        </div>
      </div>

      <!-- Right Column -->
      <div class="right-col">
        <div class="right-header">
        
        </div>

        <div class="sport-cards">
          <div class="sport-card" @click="selectSport('badminton')">
            <div class="sport-top">
              <span class="sport-emoji">🏸</span>
              <p class="sport-name">BADMINTON</p>
              <p class="sport-price">100 THB/Hr</p>
            </div>
            <div class="sport-img-wrap">
              <img :src="shuttlecockImg" alt="Badminton" class="sport-img" />
            </div>
            <div class="sport-booking"><span>🏸</span><span>Booking</span></div>
          </div>

          <div class="sport-card" @click="selectSport('football')">
            <div class="sport-top">
              <span class="sport-emoji">⚽</span>
              <p class="sport-name">FOOTBALL</p>
              <p class="sport-price">400 THB/Hr</p>
            </div>
            <div class="sport-img-wrap">
              <img :src="footballImg" alt="Football" class="sport-img" />
            </div>
            <div class="sport-booking"><span>⚽</span><span>Booking</span></div>
          </div>
        </div>
      </div>
    </div>
    <FooterSection/>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import shuttlecockImg from '../assets/shuttlecock.png'
import footballImg from '../assets/Football.png'
import { useRouter } from 'vue-router'
import NavBar from '../components/NavBar.vue'
import FooterSection from "../components/FooterSection.vue"

const router = useRouter()
const userName = 'Suwanon Choojan'
const userDept = 'IT'

const todayDay = computed(() => new Date().getDay())
const formattedDate = computed(() =>
  new Date().toLocaleDateString('en-US', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  })
)
const dayColors: Record<number, string> = {
  0: '#EF5350',
  1: '#FFB300',
  2: '#E91E63',
  3: '#4CAF50',
  4: '#FF7043',
  5: '#42A5F5',
  6: '#AB47BC',
}
const todayColor = computed(() => dayColors[todayDay.value])

const selectSport = (sport: string) => {
  router.push(`/reserve/badminton?sport=${sport}`)  // ✅ ส่ง sport เป็น query
}
</script>

<style scoped>
.reserve-wrap {
  width: 100%;
  min-height: 100vh;
  background-image: url('../assets/background.png');
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
   display: flex;
  flex-direction: column; 

}

/* 👇 ทำให้ Navbar เต็มจอ */
:deep(nav),
:deep(.navbar),
:deep(.nav-container) {
  width: 100%;
}


.main-content {
  flex: 1;
  display: flex;
  flex-direction: row;
  gap: 70px;
  padding: 24px 60px;
  align-items: center;
  justify-content: center;
  width: 100%;
  max-width: 1200px;
  margin: 0 auto;
}

.left-col {
  display: flex;
  flex-direction: column;
  gap: 20px;
  min-width: 300px;
  max-width: 320px;
}

.page-title h1 {
  font-size: 50px;
  font-weight: 800;
  color: #1a1a1a;
  margin: 0;
  font-family: 'Sarabun', sans-serif;
  
}

.page-title .sub {
  font-size: 15px;
  color: #555;
  margin-top: 2px;
  font-weight: 600;
  font-family: 'Sarabun', sans-serif;
}

.info-card {
  background: white;
  border-radius: 20px;
  padding: 15px 20px;
  box-shadow: 0 4px 16px rgba(0,0,0,0.08);
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.info-card h3 {
  font-size: 15px;
  font-weight: 700;
  margin: 0;
  color: #1a1a1a;
  font-family: 'Sarabun', sans-serif;
}

.note { font-size: 12px; color: #555; margin: 0; font-family: 'Sarabun', sans-serif;}
.note.muted { color: #999; }

.date-badge {
  display: inline-flex;
  align-items: center;
  gap: 20px;
  padding: 8px 16px;
  border-radius: 30px;
  color: white;
  font-weight: 700;
  font-size: 13px;
  width: fit-content;
  transition: background-color 0.3s;
  font-family: 'Sarabun', sans-serif;
}

.user-row {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 13px;
  color: #333;
  font-family: 'Sarabun', sans-serif;
}

.right-col {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 15px;
}

.right-header {
  display: flex;
  flex-direction: column;
  align-items: center;
  color: #777;
  font-size: 13px;
  gap: 2px;
  font-family: 'Sarabun', sans-serif;
}

.sport-cards {
  display: flex;
  flex-direction: row;
  gap: 60px;
  justify-content: center;
}

.sport-card {
  background: white;
  border-radius: 30px;
  width: 185px;
  overflow: hidden;
  box-shadow: 0 6px 24px rgba(0,0,0,0.12);
  cursor: pointer;
  transition: transform 0.2s, box-shadow 0.2s;
  display: flex;
  flex-direction: column;
}

.sport-card:hover {
  transform: translateY(-6px);
  box-shadow: 0 12px 32px rgba(0,0,0,0.18);
}

.sport-top { padding: 12px 12px 6px; text-align: center; }
.sport-emoji { font-size: 24px; font-family: 'Sarabun', sans-serif; }
.sport-name { font-weight: 800; font-size: 14px; margin: 4px 0 2px; color: #1a1a1a; font-family: 'Sarabun', sans-serif;}
.sport-price { font-size: 12px; color: #555; margin: 0; font-family: 'Sarabun', sans-serif;}

.sport-img-wrap { width: 100%; height: 130px; overflow: hidden; }
.sport-img { width: 100%; height: 100%; object-fit: cover; }

.sport-booking {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 12px;
  font-weight: 700;
  font-size: 13px;
  color: #1a1a1a;
  border-top: 1px solid #f0f0f0;
  font-family: 'Sarabun', sans-serif;
}
</style>