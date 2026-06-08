<script setup lang="ts">
import { useRouter } from 'vue-router'

import HeroBanner from '../components/home/HeroBanner.vue'
import ReservationTable from '../components/home/ReservationTable.vue'
import NavBar from '../components/NavBar.vue'
import bgImage from '../assets/background.png'
const router = useRouter()

function goToReserve() {
  router.push('/reserve')
}
</script>

<template>
  <div class="home-wrapper" :style="{ backgroundImage: `url(${bgImage})` }">
  <NavBar />
  <HeroBanner @reserve="goToReserve" />
  <ReservationTable />
</div>
</template>

<style scoped>
.home-wrapper {
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
  background-attachment: fixed;
  min-height: 100vh;
}
</style>