<template>
  <div class="page-wrapper">
    <NavBarAdmin />

    <div class="main-content">
      <!-- Left Sidebar -->
      <aside class="sidebar section-card">
        <h2 class="sidebar-main-title">Admin Dashboard</h2>
        <p class="select-date-label">เลือกวันที่</p>
        <p class="selected-date-display">{{ selectedDateDisplay }}</p>

        <div class="calendar-widget">
          <div class="calendar-header">
            <span>{{ monthLabel }}</span>
            <div class="calendar-nav">
              <button class="cal-nav-btn" @click="prevMonth">‹</button>
              <button class="cal-nav-btn" @click="nextMonth">›</button>
            </div>
          </div>
          <div class="cal-weekdays">
            <span v-for="d in ['อา.','จ','อ','พ','พฤ','ศ','ส']" :key="d">{{ d }}</span>
          </div>
          <div class="calendar-grid">
            <span
  v-for="(dayNum, index) in calendarDays"
  :key="index"
  class="cal-day"
  :class="{
  'is-selected': dayNum !== null
    && dayNum === selectedDate.getDate()
    && currentMonth === selectedDate.getMonth()
    && currentYear === selectedDate.getFullYear(),
    'is-empty': !dayNum
  }"
  @click="selectDay(dayNum)"
>{{ dayNum }}</span>
          </div>
        </div>
      </aside>

      <!-- Right Main Area -->
      <main class="schedule-area">
        <div class="top-bar">
          <button class="add-btn" @click="openAddModal">+ เพิ่มประเภทสนาม</button>
        </div>

        <!-- Court Types Table -->
        <section class="section-card table-section">
          <h2 class="section-title">จัดการประเภทสนาม</h2>
          <p class="section-sub">เพิ่ม / แก้ไข / ลบ ประเภทสนามกีฬา</p>

          <div v-if="loading" class="loading-text">กำลังโหลด...</div>

          <table v-else class="court-table">
            <thead>
              <tr>
                <th>ลำดับ</th>
                <th>ไอคอน</th>
                <th>ชื่อประเภทสนาม</th>
                <th>รายละเอียด</th>
                <th>สถานะ</th>
                <th>จัดการ</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="!loading && courtTypes.length === 0">
                <td colspan="5" class="empty-row">ไม่มีข้อมูลประเภทสนาม</td>
              </tr>
              <tr v-for="(type, index) in courtTypes" :key="type.courtTypeId">
                <td>{{ index + 1 }}</td>
                <td><span class="court-icon">{{ type.courtTypeId != null ? (iconMap[type.courtTypeId] || '🏟️') : '🏟️' }}</span></td>
                <td class="court-name-cell">{{ type.courtTypeName }}</td>
                <td class="court-desc-cell">{{ type.description }}</td>
                <td>
                  <div class="action-btns">
                    <button class="action-edit" @click="openEditModal(type)" title="แก้ไข">✏️</button>
                    <button class="action-delete" @click="type.courtTypeId != null && deleteCourtType(type.courtTypeId)" title="ลบ">🗑️</button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </section>

        <!-- Sub Courts Table -->
        <section class="section-card table-section sub-courts-section">
          <div class="sub-header">
            <div>
              <h2 class="section-title">สนามของแต่ละประเภท</h2>
              <p class="section-sub">จัดการสนามย่อยในแต่ละประเภท</p>
            </div>
            <div class="sub-controls">
              <div class="select-wrapper">
                <label>เลือกประเภทสนาม</label>
                <!-- ✅ @change เรียก fetchSubCourts ถูกต้อง -->
                <select v-model="selectedTypeId" class="type-select" @change="fetchSubCourts">
                  <option v-for="ct in courtTypes" :key="ct.courtTypeId" :value="ct.courtTypeId">
                    {{ ct.courtTypeName }} ({{ ct.description }})
                  </option>
                </select>
              </div>
              <button class="add-btn small" @click="openAddSubModal">+ เพิ่มสนาม</button>
            </div>
          </div>

          <div v-if="subLoading" class="loading-text">กำลังโหลด...</div>

          <table v-else class="court-table">
            <thead>
              <tr>
                <th>ลำดับ</th>
                <th>ชื่อสนาม</th>
                <th>ช่วงวันที่จอง</th>
                <th>ช่วงเวลา</th>
                <th>ราคา/ช่วง</th>
                <th>จัดการ</th>
              </tr>
            </thead>
            <tbody>
              <!-- ✅ ใช้ field จาก Court interface จริง -->
              <tr v-for="(sub, index) in subCourts" :key="sub.courtId">
                <td>{{ index + 1 }}</td>
                <td class="court-name-cell">{{ sub.courtName }}</td>
                <td class="court-desc-cell">
                  {{ sub.startReserveDate }} – {{ sub.endReserveDate }}
                </td>
                <td>{{ sub.startReserveTime }} – {{ sub.endReserveTime }}</td>
                <td>{{ sub.slotPrice }} บาท</td>
                <td>
                  <div class="action-btns">
                    <button class="action-edit" title="แก้ไข">
                      <PencilLine :size="18" />
                    </button>
                    <!-- ✅ ใช้ sub.courtId แทน sub.id -->
                    <button class="action-delete" @click="deleteSubCourt(sub.courtId)" title="ลบ">
                      <Trash :size="18" />
                    </button>
                  </div>
                </td>
              </tr>
              <tr v-if="subCourts.length === 0">
                <td colspan="6" class="empty-row">ไม่มีข้อมูลสนามในประเภทนี้</td>
              </tr>
            </tbody>
          </table>
        </section>
      </main>
    </div>

    <FooterSection />

    <!-- Add/Edit CourtType Modal -->
    <Transition name="fade">
      <div v-if="showModal" class="modal-overlay" @click="closeModal">
        <div class="modal-box" @click.stop>
          <div class="modal-header">
            <h3>{{ isEditing ? 'แก้ไขประเภทสนามกีฬา' : 'เพิ่มประเภทสนามกีฬา' }}</h3>
            <button class="modal-close" @click="closeModal">✕</button>
          </div>

          <div class="modal-body">
            <!-- Icon Picker -->
            <div class="form-group">
              <label>ไอคอน</label>
              <div class="icon-picker">
                <span
                  v-for="ic in iconOptions"
                  :key="ic"
                  class="icon-option"
                  :class="{ selected: selectedIcon === ic }"
                  @click="selectedIcon = ic"
                >{{ ic }}</span>
              </div>
            </div>

            <div class="form-group">
              <label>ชื่อประเภทสนาม *</label>
              <input v-model="form.courtTypeName" type="text" placeholder="เช่น สนามแบดมินตัน" />
            </div>

            <div class="form-group">
              <label>คำอธิบายสั้นๆ</label>
              <input v-model="form.description" type="text" placeholder="เช่น Badminton Court" />
            </div>

            <div class="form-group">
              <label>ลำดับการแสดงผล</label>
              <input v-model.number="form.sequence" type="number" min="1" />
            </div>

            <!-- Save Error -->
            <div v-if="saveError" class="error-banner">⚠️ {{ saveError }}</div>
          </div>

          <div class="modal-footer">
            <button class="btn-cancel" @click="closeModal">ยกเลิก</button>
            <button
              class="btn-confirm"
              :disabled="!form.courtTypeName || saving"
              @click="saveCourtType"
            >
              <span v-if="saving">กำลังบันทึก...</span>
              <span v-else>{{ isEditing ? 'บันทึกการแก้ไข' : 'เพิ่มประเภทสนาม' }}</span>
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import NavBarAdmin from '../components/NavBarAdmin.vue'
import FooterSection from '../components/FooterSection.vue'

import { Trash, PencilLine } from 'lucide-vue-next'
import { apiService, type CourtType, type Court } from '../servies/apiService'
// ─── State ───────────────────────────────────────────────────────────────────
const courtTypes   = ref<CourtType[]>([])
const courts       = ref<Court[]>([])
const selectedCourtType = ref<CourtType | null>(null)
const selectedTypeId    = ref<number | null>(null)
const loading      = ref(false)
const loadingCourts = ref(false)
const errorMsg     = ref('')

// ─── Modal State ──────────────────────────────────────────────────────────────
const showModal    = ref(false)
const isEditing    = ref(false)
const currentId    = ref<number | null>(null)
const saving       = ref(false)
const saveError    = ref('')
const selectedIcon = ref('🏟️')
const iconOptions  = ['🏸', '⚽', '🏀', '🏓', '🏋️', '🏊', '🎾', '🥊', '🏐', '⛳', '🏟️', '🏑', '🎱', '🤺', '🏄']

// ─── Icon Map (localStorage) ──────────────────────────────────────────────────
const ICON_MAP_KEY = 'courtTypeIconMap'
const loadIconMap = (): Record<number, string> => {
  try { return JSON.parse(localStorage.getItem(ICON_MAP_KEY) || '{}') } catch { return {} }
}
const saveIconMap = (map: Record<number, string>) => {
  localStorage.setItem(ICON_MAP_KEY, JSON.stringify(map))
}
const iconMap = ref<Record<number, string>>(loadIconMap())

const form = ref<CourtType>({
  courtTypeName: '',
  description: '',
  sequence: 1,
  imgUuid: 'b4099451-adff-439f-94d2-3357b273045a',
})




// ─── API: ดึงประเภทสนามทั้งหมด ────────────────────────────────────────────────
const fetchCourtTypes = async () => {
  loading.value = true
  errorMsg.value = ''
  try {
    const res = await apiService.getAllCourtTypes()
    console.log('[fetchCourtTypes] response:', res)
    if (res.statusCode === 200) {
      courtTypes.value = res.data
      console.log(JSON.stringify(courtTypes.value))
    } else {
      errorMsg.value = `โหลดข้อมูลไม่สำเร็จ (statusCode: ${res.statusCode})`
    }
  } catch (error: any) {
    console.error('[fetchCourtTypes] error:', error)
    errorMsg.value = error?.message ?? 'ไม่สามารถเชื่อมต่อ API ได้ กรุณาลองใหม่อีกครั้ง'
  } finally {
    loading.value = false
  }
}

// ─── API: ดึงสนามย่อย ─────────────────────────────────────────────────────────
const selectCourtType = async (type: CourtType) => {
  selectedCourtType.value = type
  courts.value = []
  if (type.courtTypeId == null) return
  loadingCourts.value = true
  try {
    const res = await apiService.getCourtsByTypeId(type.courtTypeId)
    console.log('[getCourtsByTypeId] response:', res)
    if (res.statusCode === 200) {
      courts.value = res.data
    }
  } catch (error) {
    console.error('[getCourtsByTypeId] error:', error)
  } finally {
    loadingCourts.value = false
  }
}

const onSelectChange = () => {
  const found = courtTypes.value.find(ct => ct.courtTypeId === selectedTypeId.value)
  if (found) selectCourtType(found)
}

// ─── API: บันทึก ──────────────────────────────────────────────────────────────
const saveCourtType = async () => {
  saving.value = true
  saveError.value = ''
  try {
    const payload = { ...form.value }
    if (isEditing.value && currentId.value != null) {
      await apiService.updateCourtType(currentId.value, { ...payload, updatedBy: '12345' })
      iconMap.value[currentId.value] = selectedIcon.value
      saveIconMap(iconMap.value)
    } else {
      const res = await apiService.createCourtType({ ...payload, createdBy: '12345' })
      console.log('[createCourtType] response:', res)
      const newId = res?.data?.courtTypeId
      if (newId != null) {
        iconMap.value[newId] = selectedIcon.value
        saveIconMap(iconMap.value)
      }
    }
    closeModal()
    await fetchCourtTypes()
  } catch (error: any) {
    console.error('[saveCourtType] error:', error)
    saveError.value = error?.message ?? 'บันทึกไม่สำเร็จ กรุณาลองใหม่'
  } finally {
    saving.value = false
  }
}
const fetchAllCourts = async () => {
  loadingCourts.value = true
  try {
    const res = await apiService.getAllCourts()
    if (res.statusCode === 200) courts.value = res.data
  } catch (error) {
    console.error(error)
  } finally {
    loadingCourts.value = false
  }
}
// ─── API: ลบ ──────────────────────────────────────────────────────────────────
const deleteCourtType = async (id: number) => {
  if (!confirm('คุณแน่ใจหรือไม่ว่าต้องการลบประเภทสนามนี้?')) return
  try {
    await apiService.deleteCourtType(id, '12345')
    if (selectedCourtType.value?.courtTypeId === id) {
      selectedCourtType.value = null
      courts.value = []
      selectedTypeId.value = null
    }
    // ลบ icon ออกจาก map ด้วย
    delete iconMap.value[id]
    saveIconMap(iconMap.value)
    await fetchCourtTypes()
  } catch (error) {
    console.error('[deleteCourtType] error:', error)
  }
}
 
// ─── Modal Helpers ────────────────────────────────────────────────────────────
const openAddModal = () => {
  isEditing.value  = false
  currentId.value  = null
  selectedIcon.value = '🏟️'
  saveError.value  = ''
  form.value = { courtTypeName: '', description: '', sequence: 1, imgUuid: 'b4099451-adff-439f-94d2-3357b273045a' }
  showModal.value  = true
}

const openEditModal = (type: CourtType) => {
  isEditing.value  = true
  currentId.value  = type.courtTypeId ?? null
  selectedIcon.value = type.courtTypeId != null ? (iconMap.value[type.courtTypeId] || '🏟️') : '🏟️'
  saveError.value  = ''
  form.value = {
    courtTypeName: type.courtTypeName,
    description:   type.description,
    sequence:      type.sequence,
    imgUuid:       type.imgUuid,
  }
  showModal.value = true
}

const closeModal = () => { showModal.value = false }

// ─── Calendar State ───────────────────────────────────────────────────────────
const today = new Date()
const selectedDate  = ref(new Date())
const currentMonth  = ref(today.getMonth())
const currentYear   = ref(today.getFullYear())

const monthNames = ['มกราคม','กุมภาพันธ์','มีนาคม','เมษายน','พฤษภาคม','มิถุนายน',
                    'กรกฎาคม','สิงหาคม','กันยายน','ตุลาคม','พฤศจิกายน','ธันวาคม']

const monthLabel = computed(() =>
  `${monthNames[currentMonth.value]} ${currentYear.value + 543}`)

const selectedDateDisplay = computed(() =>
  selectedDate.value.toLocaleDateString('th-TH', { dateStyle: 'long' }))

const calendarDays = computed(() => {
  const firstDay = new Date(currentYear.value, currentMonth.value, 1).getDay()
  const daysInMonth = new Date(currentYear.value, currentMonth.value + 1, 0).getDate()
  const days: (number | null)[] = Array(firstDay).fill(null)
  for (let i = 1; i <= daysInMonth; i++) days.push(i)
  return days
})

const selectDay = (day: number | null) => {
  if (!day) return
  selectedDate.value = new Date(currentYear.value, currentMonth.value, day)
}
const prevMonth = () => {
  if (currentMonth.value === 0) { currentMonth.value = 11; currentYear.value-- }
  else currentMonth.value--
}
const nextMonth = () => {
  if (currentMonth.value === 11) { currentMonth.value = 0; currentYear.value++ }
  else currentMonth.value++
}

// ─── Sub Courts State ─────────────────────────────────────────────────────────
const subCourts = ref<Court[]>([])
const subLoading = ref(false)

const fetchSubCourts = async () => {
  if (!selectedTypeId.value) return
  subLoading.value = true
  try {
    const res = await apiService.getCourtsByTypeId(selectedTypeId.value)
    if (res.statusCode === 200) subCourts.value = res.data
  } catch (e) {
    console.error(e)
  } finally {
    subLoading.value = false
  }
}

const openAddSubModal = () => {
  // TODO: implement add sub court modal
  alert('เปิด modal เพิ่มสนาม')
}

const deleteSubCourt = async (courtId: number) => {
  if (!confirm('ต้องการลบสนามนี้หรือไม่?')) return
  try {
    // await apiService.deleteCourt(courtId, '12345')
    await fetchSubCourts()
  } catch (e) {
    console.error(e)
  }
}

// ─── Lifecycle ────────────────────────────────────────────────────────────────
onMounted(() => {
  fetchCourtTypes()
  fetchAllCourts()
})
</script>

<style scoped>
/* (ใช้ style เดิมทั้งหมด เพิ่มเฉพาะส่วนที่ขาด) */

.loading-text {
  text-align: center;
  padding: 24px;
  color: #888;
  font-size: 0.9rem;
}

.empty-row {
  text-align: center;
  color: #aaa;
  font-size: 0.85rem;
  padding: 24px !important;
}

.btn-confirm:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

/* ─── (วางสไตล์เดิมทั้งหมดของคุณไว้ด้านล่างนี้) ─── */
.page-wrapper {
  font-family: 'Sarabun', sans-serif;
  min-height: 100vh;
  background-image: url('../assets/background.png');
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
  display: flex;
  flex-direction: column;
}
/* ... ต่อด้วย style เดิมทั้งหมด ... */
</style>

<style scoped>
.page-wrapper {
  font-family: 'Sarabun', sans-serif;
  min-height: 100vh;
  background-image: url('../assets/background.png');
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
  display: flex;
  flex-direction: column;
}

.main-content {
  flex: 1;
  display: flex;
  gap: 24px;
  padding: 24px 28px;
}

.section-card {
  background: rgba(255,255,255,0.88);
  border-radius: 16px;
  box-shadow: 0 4px 20px rgba(0,0,0,0.08);
  padding: 20px;
}

/* ─── Sidebar ─── */
.sidebar {
  width: 260px;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
  height: fit-content;
}

.sidebar-main-title {
  font-size: 1.1rem;
  font-weight: 700;
  color: #1b5e20;
  margin-bottom: 8px;
}

.select-date-label {
  font-size: 0.82rem;
  color: #888;
}

.selected-date-display {
  font-size: 1.5rem;
  font-weight: 700;
  color: #1a1a1a;
  margin-bottom: 12px;
}

.calendar-widget {
  background: white;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 4px 12px rgba(0,0,0,0.1);
}

.calendar-header {
  background: #26A69A;
  color: white;
  padding: 12px 16px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-weight: 600;
  font-size: 0.95rem;
}

.calendar-nav { display: flex; gap: 8px; }
.cal-nav-btn {
  background: white;
  border: none;
  color: #333;
  width: 24px;
  height: 24px;
  border-radius: 4px;
  cursor: pointer;
  font-weight: bold;
}

.cal-weekdays {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  text-align: center;
  padding: 8px 8px 0;
  font-size: 0.75rem;
  font-weight: 700;
  color: #888;
}

.calendar-grid {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  padding: 4px 8px 12px;
  text-align: center;
}

.cal-day {
  padding: 7px 0;
  font-size: 0.82rem;
  cursor: pointer;
  border-radius: 8px;
  transition: background 0.15s;
  color: #333;
}
.cal-day:hover:not(.is-empty) { background: #e8f5e9; }
.cal-day.is-selected { background: #c8e6c9; font-weight: 700; }
.cal-day.is-empty { cursor: default; }

/* ─── Right Area ─── */
.schedule-area {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.top-bar {
  display: flex;
  justify-content: flex-end;
}

.add-btn {
  background: #1b5e20;
  color: white;
  border: none;
  padding: 10px 20px;
  border-radius: 20px;
  font-size: 0.88rem;
  font-weight: 600;
  cursor: pointer;
  font-family: 'Sarabun', sans-serif;
  transition: background 0.2s;
}
.add-btn:hover { background: #2e7d32; }
.add-btn.small { padding: 8px 16px; font-size: 0.82rem; }

/* ─── Tables ─── */
.table-section { overflow: hidden; }

.section-title {
  font-size: 1.1rem;
  font-weight: 700;
  color: #1a1a1a;
  margin-bottom: 2px;
}

.section-sub {
  font-size: 0.8rem;
  color: #888;
  margin-bottom: 16px;
}

.court-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.88rem;
}

.court-table thead tr {
  background: #f5f5f5;
  border-radius: 8px;
}

.court-table th {
  padding: 12px 16px;
  text-align: left;
  font-weight: 700;
  color: #555;
  font-size: 0.82rem;
  border-bottom: 2px solid #eee;
}

.court-table td {
  padding: 14px 16px;
  border-bottom: 1px solid #f0f0f0;
  color: #333;
  vertical-align: middle;
}

.court-table tbody tr:hover { background: #fafafa; }
.court-table tbody tr:last-child td { border-bottom: none; }

.court-icon { font-size: 1.4rem; }
.court-name-cell { font-weight: 600; }
.court-desc-cell { color: #777; }

.status-badge {
  padding: 5px 14px;
  border-radius: 20px;
  font-size: 0.78rem;
  font-weight: 700;
}
.status-badge.open { background: #e8f5e9; color: #2e7d32; }
.status-badge.closed { background: #f0f0f0; color: #888; }

.action-btns { display: flex; gap: 8px; }
.action-edit, .action-delete {
  background: none;
  border: none;
  cursor: pointer;
  font-size: 1rem;
  padding: 4px 6px;
  border-radius: 6px;
  transition: background 0.15s;
}
.action-edit:hover { background: #e8f5e9; }
.action-delete:hover { background: #ffebee; }

/* ─── Sub Courts ─── */
.sub-courts-section { margin-top: 0; }

.sub-header {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  margin-bottom: 16px;
  flex-wrap: wrap;
  gap: 12px;
}

.sub-controls {
  display: flex;
  align-items: flex-end;
  gap: 12px;
}

.select-wrapper {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.select-wrapper label {
  font-size: 0.78rem;
  color: #888;
}

.type-select {
  border: 1px solid #ddd;
  border-radius: 8px;
  padding: 8px 12px;
  font-size: 0.88rem;
  font-family: 'Sarabun', sans-serif;
  min-width: 220px;
  cursor: pointer;
  background: white;
}

/* ─── Modal ─── */
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,0.45);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 999;
}

.modal-box {
  background: white;
  border-radius: 16px;
  padding: 28px;
  width: 460px;
  max-width: 95vw;
  box-shadow: 0 8px 40px rgba(0,0,0,0.2);
  animation: modalPop 0.25s cubic-bezier(0.34,1.56,0.64,1);
}

@keyframes modalPop {
  from { transform: scale(0.85); opacity: 0; }
  to   { transform: scale(1); opacity: 1; }
}

.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20px;
  border-bottom: 1px solid #eee;
  padding-bottom: 14px;
}

.modal-header h3 {
  font-size: 1.1rem;
  font-weight: 700;
  color: #1a1a1a;
}

.modal-close {
  background: none;
  border: none;
  font-size: 1.1rem;
  cursor: pointer;
  color: #888;
}

.modal-body {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.form-group label {
  font-size: 0.82rem;
  font-weight: 600;
  color: #555;
}

.form-group input {
  border: 1px solid #ddd;
  border-radius: 8px;
  padding: 10px 12px;
  font-size: 0.9rem;
  font-family: 'Sarabun', sans-serif;
  transition: border 0.2s;
}

.form-group input:focus {
  outline: none;
  border-color: #2e7d32;
}

/* Icon Picker */
.icon-picker {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.icon-option {
  font-size: 1.4rem;
  width: 42px;
  height: 42px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 8px;
  border: 2px solid #eee;
  cursor: pointer;
  transition: all 0.15s;
}

.icon-option:hover { border-color: #81c784; background: #f1f8e9; }
.icon-option.selected { border-color: #2e7d32; background: #e8f5e9; }

/* Toggle */
.toggle-row {
  display: flex;
  align-items: center;
  gap: 12px;
}

.toggle-label { font-size: 0.85rem; color: #888; }
.toggle-label.active-label { color: #2e7d32; font-weight: 600; }

.toggle-switch {
  width: 48px;
  height: 26px;
  background: #ddd;
  border-radius: 13px;
  cursor: pointer;
  position: relative;
  transition: background 0.2s;
}
.toggle-switch.on { background: #2e7d32; }

.toggle-knob {
  position: absolute;
  top: 3px;
  left: 3px;
  width: 20px;
  height: 20px;
  background: white;
  border-radius: 50%;
  transition: left 0.2s;
  box-shadow: 0 1px 4px rgba(0,0,0,0.2);
}
.toggle-switch.on .toggle-knob { left: 25px; }

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 24px;
}

.btn-cancel {
  background: #f5f5f5;
  border: none;
  border-radius: 8px;
  padding: 10px 20px;
  font-size: 0.88rem;
  font-family: 'Sarabun', sans-serif;
  cursor: pointer;
  color: #555;
}
.btn-cancel:hover { background: #eee; }

.btn-confirm {
  background: #1b5e20;
  color: white;
  border: none;
  border-radius: 8px;
  padding: 10px 20px;
  font-size: 0.88rem;
  font-weight: 600;
  font-family: 'Sarabun', sans-serif;
  cursor: pointer;
  transition: background 0.2s;
}
.btn-confirm:hover { background: #2e7d32; }

/* ─── Transitions ─── */
.fade-enter-active, .fade-leave-active { transition: opacity 0.2s ease; }
.fade-enter-from, .fade-leave-to { opacity: 0; }
</style>