<template>
  <div class="dashboard-page">
    <NavBarAdmin />
    <!-- --- Background Deco --- -->
    <!-- ปลดล็อกบรรทัดนี้เมื่อมีรูปพื้นหลังจริง -->

    <div class="main-content">
      <!-- --- Left Sidebar --- -->
      <aside class="sidebar section-card">
        <h2 class="sidebar-main-title">Admin Dashboard</h2>
        <p class="select-date-label">เลือกวันที่</p>
        <p class="selected-date-display">{{ selectedDate }}</p>

        <!-- Calendar Component -->
        <div class="calendar-widget">
          <div class="calendar-header">
            <span>{{ monthYear }}</span>
            <div class="calendar-nav">
              <button class="cal-nav-btn" @click="prevMonth">‹</button>
              <button class="cal-nav-btn" @click="nextMonth">›</button>
            </div>
          </div>
          <div class="cal-weekdays">
            <span v-for="d in ['อา', 'จ', 'อ', 'พ', 'พฤ', 'ศ', 'ส']" :key="d">{{
              d
            }}</span>
          </div>
          <div class="calendar-grid">
            <span
              v-for="(dayNum, index) in calendarDays"
              :key="index"
              class="cal-day"
              :class="{
                'is-selected': dayNum === selectedDay && isCurrentViewMonth,
                'is-empty': !dayNum,
              }"
              @click="selectDate(dayNum)"
            >
              {{ dayNum }}
            </span>
          </div>
        </div>
      </aside>

      <!-- --- Main Schedule Area --- -->
      <main class="schedule-area">
        <!-- Schedule Section Card -->
        <section class="schedule-section section-card">
          <h2 class="schedule-title">
            หมายกำหนดการ: {{ currentScheduleDate }}
          </h2>

          <!-- Time Header Row -->
          <div class="time-header-row">
            <div class="court-col-header">สนาม</div>
            <div v-for="time in timeSlots" :key="time" class="time-slot">
              {{ time }}
            </div>
          </div>

          <!-- Court Groups and Rows -->
          <div
            v-for="(group, gIndex) in courtGroups"
            :key="gIndex"
            class="court-group"
          >
            <!-- Group Header (Hidden for Badminton based on image) -->
            <div
              v-if="group.type === 'Football Arena'"
              class="group-header-row"
            >
              <div class="court-col-header"></div>
              <div
                v-for="time in timeSlots"
                :key="'g-' + time"
                class="time-slot"
              >
                {{ time }}
              </div>
            </div>

            <!-- Court Rows -->
            <div
              v-for="court in group.courts"
              :key="court.name"
              class="court-row"
            >
              <div class="court-name">{{ court.name }}</div>
              <div
                v-for="slot in court.statuses"
                :key="slot.time"
                class="status-cell"
              >
                <span
                  class="status-badge clickable"
                  :style="{
                    color: getStatusObj(slot.status).color,
                    backgroundColor: getStatusObj(slot.status).bgColor,
                  }"
                  @click="handleFreeClick(court, slot)"
                >
                  {{ getStatusObj(slot.status).label }}
                </span>
              </div>
            </div>
          </div>
        </section>

        <!-- Bottom Action Button -->
        <button class="add-type-btn" @click="goToManageCourtType">
          +เพิ่มประเภทสนาม
        </button>
      </main>
    </div>

    <ModalLockSlot
      v-if="isShowModal"
      :courtName="selectedCourt"
      :allTimeSlots="timeSlots"
      :availableSlots="getAvailableSlots(selectedCourt)"
      @close="isShowModal = false"
      @confirm="handleConfirmLock"
    />

    <!-- Popup เหตุผล -->
    <div
      v-if="showReasonPopup"
      class="reason-popup-overlay"
      @click="showReasonPopup = false"
    >
      <div class="reason-popup" @click.stop>
        <h3>ปิดสนาม</h3>

        <p><strong>สนาม:</strong> {{ popupCourt }}</p>
        <p><strong>เวลา:</strong> {{ popupTime }}</p>

        <div class="reason-box">
          {{ popupReason }}
        </div>

        <button class="close-popup-btn" @click="showReasonPopup = false">
          ปิด
        </button>
      </div>
    </div>

    <!-- --- Footer --- -->
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from "vue";
import { useRouter } from "vue-router";
import NavBar from "../components/NavBar.vue";
import FooterSection from "../components/FooterSection.vue";
import NavBarAdmin from "../components/NavBarAdmin.vue";
import ModalLockSlot from "../views/ModalLockSlot.vue";

// --- Types ---
interface Status {
  label: string;
  color: string;
  bgColor: string;
}

interface CourtStatus {
  time: string; // '14:00'
  status: "FREE" | "CLOSED";
  reason?: string;
}

interface Court {
  name: string; // 'Badminton A'
  statuses: CourtStatus[];
}

interface CourtGroup {
  type: string; // 'Badminton', 'Football'
  courts: Court[];
}

const router = useRouter();

const goToManageCourtType = () => {
  router.push("/manage-court-type");
};

// ── วันที่จากเครื่อง ──
const today = new Date();

// sidebar date — แสดงวันนี้
const selectedDate = ref(
  today.toLocaleDateString("th-TH", {
    weekday: "short",
    year: 'numeric',
    month: "short",
    day: "numeric",
  }),
);

// schedule title date
const currentScheduleDate = ref(
  today.toLocaleDateString("th-TH", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }),
);

const timeSlots = [
  "14:00",
  "15:00",
  "16:00",
  "17:00",
  "18:00",
  "19:00",
  "20:00",
  "21:00",
];

const statusMap: Record<"FREE" | "CLOSED", Status> = {
  FREE: {
    label: "เปิด",
    color: "#1B5E20",
    bgColor: "#E8F5E9",
  },

  CLOSED: {
    label: "ปิด",
    color: "#B71C1C",
    bgColor: "#FFEBEE",
  },
};

// Mock data based on image_2.png
const courtGroups = ref<CourtGroup[]>([
  {
    type: "Badminton",
    courts: [
      {
        name: "แบดมินตัน A",
        statuses: [
          { time: "14:00", status: "FREE" },
          { time: "15:00", status: "FREE" },
          { time: "16:00", status: "CLOSED" },
          { time: "17:00", status: "FREE" },
          { time: "18:00", status: "FREE" },
          { time: "19:00", status: "FREE" },
          { time: "20:00", status: "FREE" },
          { time: "21:00", status: "FREE" },
        ],
      },
      {
        name: "แบดมินตัน B",
        statuses: timeSlots.map((time) => ({ time, status: "FREE" })),
      },
      {
        name: "แบดมินตัน C",
        statuses: timeSlots.map((time) => ({ time, status: "FREE" })),
      },
      {
        name: "แบดมินตัน D",
        statuses: timeSlots.map((time) => ({ time, status: "FREE" })),
      },
    ],
  },
  {
    type: "Football Arena",
    courts: [
      {
        name: "ฟุตบอลหญ้าเทียม",
        statuses: timeSlots.map((time) => ({ time, status: "FREE" })),
      },
    ],
  },
]);

// Calendar data (simulated for April 2026)
const calendarDays = computed(() => {
  const year = viewDate.value.getFullYear();
  const month = viewDate.value.getMonth();

  // วันแรกของเดือน
  const firstDay = new Date(year, month, 1).getDay();

  // จำนวนวันในเดือน
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  return [
    ...Array(firstDay).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];
});
// calendar current month
const viewDate = ref(new Date());
// วันที่ที่เลือก (วันนี้)
const selectedDay = ref(today.getDate());
const selectDate = (day: number | null) => {
  if (!day) return;
  selectedDay.value = day;

  const d = new Date(
    viewDate.value.getFullYear(),
    viewDate.value.getMonth(),
    day,
  );

  selectedDate.value = d.toLocaleDateString("th-TH", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });

  currentScheduleDate.value = d.toLocaleDateString("th-TH", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
};
// --- Methods ---
const getStatusObj = (statusStr: "FREE" | "CLOSED"): Status => {
  return statusMap[statusStr];
};

const monthYear = computed(() =>
  viewDate.value.toLocaleDateString("th-TH", {
    month: "long",
    year: "numeric",
  }),
);

const isCurrentViewMonth = computed(() => {
  const selected = new Date(
    viewDate.value.getFullYear(),
    viewDate.value.getMonth(),
    selectedDay.value,
  );
  return (
    selected.getFullYear() === viewDate.value.getFullYear() &&
    selected.getMonth() === viewDate.value.getMonth()
  );
});

const isShowModal = ref(false);
const selectedCourt = ref("");
const selectedSlot = ref("");
//เพิ่ม
const showReasonPopup = ref(false);
const popupReason = ref("");
const popupCourt = ref("");
const popupTime = ref("");

const handleFreeClick = (court: any, slot: any) => {
  console.log("clicked", slot.status);

  if (slot.status === "FREE") {
    console.log("เปิด modal แล้ว");

    selectedCourt.value = court.name;
    selectedSlot.value = slot.time;
    isShowModal.value = true;
  } else if (slot.status === "CLOSED") {
    popupCourt.value = court.name;
    popupTime.value = slot.time;
    popupReason.value = slot.reason || "ไม่มีเหตุผล";

    showReasonPopup.value = true;
  }
};
const handleConfirmLock = (data: any) => {
  // สร้าง reason string จาก reasons + note
  const reasonParts: string[] = [];

  if (data.reasons?.general?.enabled) {
    const cat = data.reasons.general.category || "กิจกรรมทั่วไป";
    const items = data.reasons.general.items.filter(Boolean);
    reasonParts.push(
      `กิจกรรมทั่วไป: ${cat}${items.length ? " — " + items.join(", ") : ""}`,
    );
  }
  if (data.reasons?.internal?.enabled) {
    const cat = data.reasons.internal.category || "กิจกรรมภายใน";
    const items = data.reasons.internal.items.filter(Boolean);
    reasonParts.push(
      `กิจกรรมภายใน: ${cat}${items.length ? " — " + items.join(", ") : ""}`,
    );
  }
  if (data.note) {
    reasonParts.push(`หมายเหตุ: ${data.note}`);
  }

  const reasonText = reasonParts.join("\n") || "ไม่มีเหตุผล";

  courtGroups.value.forEach((group) => {
    group.courts.forEach((court) => {
      if (court.name === data.courtName) {
        court.statuses.forEach((s) => {
          if (data.slots.includes(s.time)) {
            s.status = "CLOSED";
            s.reason = reasonText; // ✅ บันทึกครบ
          }
        });
      }
    });
  });

  isShowModal.value = false;
};
const prevMonth = () => {
  viewDate.value = new Date(
    viewDate.value.getFullYear(),
    viewDate.value.getMonth() - 1,
    1,
  );
};

const nextMonth = () => {
  viewDate.value = new Date(
    viewDate.value.getFullYear(),
    viewDate.value.getMonth() + 1,
    1,
  );
};

const getAvailableSlots = (courtName: string) => {
  const court = courtGroups.value
    .flatMap((group) => group.courts)
    .find((c) => c.name === courtName);

  if (!court) return [];

  return court.statuses.filter((s) => s.status === "FREE").map((s) => s.time);
};
</script>

<style scoped>
/* --- General & Variables --- */
:root {
  --green-psu-dark: #1b5e20;
  --green-psu-mid: #2e7d32;
  --green-psu-light: #c8e6c9;
  --bg-deco-light: #f1f8e9;
  --text-main: #333;
  --card-shadow: 0 4px 15px rgba(0, 0, 0, 0.08);
}

.dashboard-page {
  font-family: "Sarabun", sans-serif;
  min-height: 100vh;
  background-image: url("../assets/background.png");
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
  position: relative;
}

.section-card {
  background: #ffffffcc;
  border-radius: 15px;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.08);
  padding: 20px;
  z-index: 1;
}

/* --- Main Content Layout --- */
.main-content {
  flex: 1;
  display: flex;
  gap: 25px;
  padding: 25px 30px;
  z-index: 1;
}

/* --- Sidebar --- */
.sidebar {
  width: 280px;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
}
.sidebar-main-title {
  font-size: 1.2rem;
  font-weight: 700;
  margin-bottom: 20px;
}
.select-date-label {
  font-size: 0.9rem;
  color: #666;
  margin-bottom: 2px;
}
.selected-date-display {
  font-size: 1.6rem;
  font-weight: 700;
  margin-bottom: 15px;
}

/* Calendar Widget */
.calendar-widget {
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.1);
  width: 100%;
}
.calendar-header {
  background-color: #26a69a;
  color: #fff;
  padding: 15px 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 1rem;
  font-weight: 700;
}
.calendar-nav {
  display: flex;
  gap: 10px;
}
.cal-nav-btn {
  width: 32px;
  height: 32px;
  border: none;
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.2);
  color: white;
  font-size: 18px;
  font-weight: 700;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
}
.cal-nav-btn:hover {
  background: rgba(255, 255, 255, 0.35);
  transform: scale(1.05);
}
.cal-nav-btn:active {
  transform: scale(0.95);
}

.cal-weekdays {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  text-align: center;
  padding: 8px 4px 4px;
  font-size: 0.75rem;
  font-weight: 700;
  color: #888;
  background: #fff;
}

.calendar-grid {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 2px;
  text-align: center;
  background: #fff;
  padding: 4px 4px 10px;
}
.cal-day {
  padding: 8px 0;
  cursor: pointer;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 8px;
  font-size: 0.85rem;
  color: #333;
}
.cal-day:hover:not(.is-empty) {
  background-color: rgba(38, 166, 154, 0.1);
}
.cal-day.is-selected {
  background-color: #c8e6c9;
  font-weight: 700;
}
.cal-day.is-empty {
  cursor: default;
}

/* --- Schedule Area --- */
.schedule-area {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 20px;
}
.schedule-title {
  font-size: 1.2rem;
  font-weight: 600;
  margin-bottom: 15px;
}

.time-header-row,
.group-header-row {
  display: grid;
  grid-template-columns: 140px repeat(8, 1fr);
  text-align: center;
  font-size: 0.85rem;
  font-weight: 700;
  color: #333;
  padding: 10px 0;
  border-bottom: 1px solid #eee;
}
.court-col-header {
  text-align: left;
  padding-left: 10px;
}

.court-group {
  margin-bottom: 10px;
}
.court-row {
  display: grid;
  grid-template-columns: 140px repeat(8, 1fr);
  align-items: center;
  padding: 10px 0;
  border-bottom: 1px solid #f5f5f5;
  font-size: 0.8rem;
}
.court-name {
  font-weight: 600;
  padding-left: 10px;
}
.status-cell {
  text-align: center;
}
.status-badge {
  padding: 4px 12px;
  border-radius: 12px;
  font-weight: 700;
  font-size: 0.7rem;
  display: inline-block;
  min-width: 50px;
  transition: all 0.2s ease;
}

.add-type-btn {
  align-self: flex-end;
  background-color: #2e7d32;
  color: white;
  border: none;
  padding: 10px 20px;
  border-radius: 20px;
  font-size: 0.8rem;
  cursor: pointer;
  font-family: "Sarabun", sans-serif;
  z-index: 1;
}

.clickable {
  cursor: pointer;
  transition: 0.15s;
}
.clickable:hover {
  opacity: 0.9;
}
.clickable:active {
  background-color: #1b5e20 !important;
  color: white !important;
  border: 2px solid #10601a;
}

/* --- Reason Popup --- */
.reason-popup-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.25);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1200;
}
.reason-popup {
  width: 340px;
  background: white;
  border-radius: 14px;
  padding: 20px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
}
.reason-popup h3 {
  color: #1b5e20;
  margin-bottom: 14px;
  font-size: 1.1rem;
}
.reason-popup p {
  font-size: 0.9rem;
  margin-bottom: 6px;
  color: #333;
}
.reason-box {
  background: #f5f5f5;
  border-radius: 8px;
  padding: 12px;
  margin-top: 10px;
  color: #333;
  font-size: 0.88rem;
  line-height: 1.6;
}
.close-popup-btn {
  margin-top: 16px;
  width: 100%;
  border: none;
  background: #2e7d32;
  color: white;
  padding: 10px;
  border-radius: 8px;
  cursor: pointer;
  font-family: "Sarabun", sans-serif;
  font-size: 0.9rem;
  font-weight: 600;
}
</style>
