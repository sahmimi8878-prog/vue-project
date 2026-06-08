<template>
  <div class="modal-overlay" @click.self="$emit('close')">
    <div class="modal-card">
 
      <!-- Header -->
      <div class="modal-header">
        <div class="modal-icon"></div>
        <Lock :size="24" color="#1B5E20" />
        <h2 class="modal-title">ปิดสนาม</h2>
        <button class="close-btn" @click="$emit('close')">✕</button>
      </div>
 
      <!-- Court name -->
      <div class="court-label">
        <span class="court-tag">{{ courtName }}</span>
      </div>
 
      <!-- Time range picker -->
      <div class="section-label">เลือกช่วงเวลาที่ต้องการปิด</div>
      <div class="time-range-row">
        <div class="time-select-group">
          <label class="time-select-label">เริ่มต้น</label>
          <select v-model="startTime" class="time-select" @change="onStartChange">
            <option v-for="t in availableSlots" :key="'s-'+t" :value="t">{{ t }}</option>
          </select>
        </div>
        <div class="range-arrow">→</div>
        <div class="time-select-group">
          <label class="time-select-label">สิ้นสุด</label>
          <select v-model="endTime" class="time-select">
            <option v-for="t in availableEndSlots" :key="'e-'+t" :value="t">{{ t }}</option>
          </select>
        </div>
      </div>
 
      <!-- Slot preview -->
      <div class="section-label">ตัวอย่างช่วงเวลาที่จะปิด</div>
      <div class="slot-preview">
        <div
          v-for="t in allTimeSlots"
          :key="'p-'+t"
          class="preview-slot"
          :class="{ 'in-range': isInRange(t), 'out-range': !isInRange(t) }"
        >{{ t }}</div>
      </div>
 
      <!-- Summary -->
      <div v-if="selectedSlots.length > 0" class="summary-box">
        <span class="summary-icon"></span>
        <Clock4 :size="20" color="#666" />
        <span>ปิด <strong>{{ selectedSlots.length }}</strong> ช่วงเวลา ({{ startTime }} – {{ endTimeDisplay }})</span>
      </div>
 
      <!-- ── สาเหตุการปิด ── -->
      <div class="section-label" style="margin-top: 4px;">สาเหตุการปิดสนาม</div>
 
      <!-- Checkbox row -->
      <div class="reason-checkbox-row">
        <label class="reason-check-label" :class="{ active: isGeneral }">
          <input type="checkbox" v-model="isGeneral" @change="onGeneralChange" />
          กิจกรรมทั่วไป
        </label>
        <label class="reason-check-label" :class="{ active: isInternal }">
          <input type="checkbox" v-model="isInternal" @change="onInternalChange" />
          กิจกรรมภายใน
        </label>
      </div>
 
      <!-- Warning if none selected -->
      <div v-if="showReasonWarning" class="reason-warning">
        <TriangleAlert :size="18" color="#743926" /> กรุณาเลือกสาเหตุการปิดสนามอย่างน้อย 1 ข้อ
      </div>
 
      <!-- กิจกรรมทั่วไป panel -->
      <div v-if="isGeneral" class="reason-panel">
        <div class="reason-panel-title">กิจกรรมทั่วไป</div>
        <select v-model="generalCategory" class="time-select" style="width:100%; margin-bottom:10px;">
          <option value="">-- เลือกประเภทกิจกรรม --</option>
          <option v-for="cat in generalCategories" :key="cat" :value="cat">{{ cat }}</option>
        </select>
        <div v-for="(item, idx) in generalItems" :key="'g-'+idx" class="activity-input-row">
          <input
            v-model="generalItems[idx]"
            class="activity-input"
            placeholder="กิจกรรม...."
          />
          <button class="btn-remove-item" @click="generalItems.splice(idx, 1)" title="ลบ">✕</button>
        </div>
        <button class="btn-add-item" @click="generalItems.push('')">+ เพิ่มกิจกรรม</button>
      </div>
 
      <!-- กิจกรรมภายใน panel -->
      <div v-if="isInternal" class="reason-panel">
        <div class="reason-panel-title">กิจกรรมภายใน</div>
        <select v-model="internalCategory" class="time-select" style="width:100%; margin-bottom:10px;">
          <option value="">-- เลือกประเภทกิจกรรม --</option>
          <option v-for="cat in internalCategories" :key="cat" :value="cat">{{ cat }}</option>
        </select>
        <div v-for="(item, idx) in internalItems" :key="'i-'+idx" class="activity-input-row">
          <input
            v-model="internalItems[idx]"
            class="activity-input"
            placeholder="กิจกรรม...."
          />
          <button class="btn-remove-item" @click="internalItems.splice(idx, 1)" title="ลบ">✕</button>
        </div>
        <button class="btn-add-item" @click="internalItems.push('')">+ เพิ่มกิจกรรม</button>
      </div>
 
      <!-- หมายเหตุ -->
      <div class="note-group">
        <label class="time-select-label">หมายเหตุ</label>
        <textarea
          v-model="note"
          class="note-textarea"
          placeholder="ระบุหมายเหตุเพิ่มเติม..."
          rows="3"
        />
      </div>
 
      <!-- Actions -->
      <div class="modal-actions">
        <button class="btn-cancel" @click="$emit('close')">ยกเลิก</button>
        <button
          class="btn-confirm"
          :disabled="selectedSlots.length === 0"
          @click="confirmLock"
        >
          ยืนยันการปิด
        </button>
      </div>
 
    </div>
  </div>
</template>
 
<script setup lang="ts">
import { ref, computed } from 'vue'
import {Lock, Clock4, TriangleAlert } from 'lucide-vue-next'
 
const props = defineProps<{
  courtName: string
  allTimeSlots: string[]
  availableSlots: string[]
}>()
 
const emit = defineEmits<{
  (e: 'close'): void
  (e: 'confirm', payload: {
    courtName: string
    slots: string[]
    reasons: {
      general: { enabled: boolean; category: string; items: string[] }
      internal: { enabled: boolean; category: string; items: string[] }
    }
    note: string
  }): void
}>()
 
// ── Time logic (เดิม) ──
const startTime = ref(props.availableSlots[0] ?? props.allTimeSlots[0])
const endTime   = ref(props.availableSlots[0] ?? props.allTimeSlots[0])
 
const availableEndSlots = computed(() => {
  const startIdx = props.allTimeSlots.indexOf(startTime.value)
  return props.availableSlots.filter(t => props.allTimeSlots.indexOf(t) >= startIdx)
})
 
const onStartChange = () => {
  const startIdx = props.allTimeSlots.indexOf(startTime.value)
  const endIdx   = props.allTimeSlots.indexOf(endTime.value)
  if (endIdx < startIdx) endTime.value = startTime.value
}
 
const selectedSlots = computed(() => {
  const startIdx = props.allTimeSlots.indexOf(startTime.value)
  const endIdx   = props.allTimeSlots.indexOf(endTime.value)
  return props.allTimeSlots
    .slice(startIdx, endIdx + 1)
    .filter(t => props.availableSlots.includes(t))
})
 
const isInRange = (t: string) => {
  const startIdx = props.allTimeSlots.indexOf(startTime.value)
  const endIdx   = props.allTimeSlots.indexOf(endTime.value)
  const i        = props.allTimeSlots.indexOf(t)
  return i >= startIdx && i <= endIdx
}
 
const endTimeDisplay = computed(() => {
  const idx = props.allTimeSlots.indexOf(endTime.value)
  if (idx + 1 < props.allTimeSlots.length) return props.allTimeSlots[idx + 1]
  const [h] = endTime.value.split(':').map(Number)
  return `${(h + 1).toString().padStart(2, '0')}:00`
})
 
// ── Reason logic (ใหม่) ──
const isGeneral  = ref(false)
const isInternal = ref(false)
 
// dropdown options — ปรับได้ตามต้องการ
const generalCategories  = ['ซ้อมกีฬาสมาพันธ์ (สาขาเวชศาสตร์ฉุกเฉิน)', 'อบรม / สัมมนา', 'บำรุงรักษาสนาม', 'อื่น ๆ']
const internalCategories = ['ซ้อมกีฬาสมาพันธ์ (สาขาเวชศาสตร์ฉุกเฉิน)', 'กิจกรรมนักศึกษา', 'ประชุมบุคลากร', 'อื่น ๆ']
 
const generalCategory  = ref('')
const internalCategory = ref('')
const generalItems     = ref<string[]>([''])
const internalItems    = ref<string[]>([''])
 
const onGeneralChange = () => {
  if (!isGeneral.value) { generalCategory.value = ''; generalItems.value = [''] }
}
const onInternalChange = () => {
  if (!isInternal.value) { internalCategory.value = ''; internalItems.value = [''] }
}
 
const note               = ref('')
const showReasonWarning  = ref(false)
 
const confirmLock = () => {
  if (!isGeneral.value && !isInternal.value) {
    showReasonWarning.value = true
    return
  }
  showReasonWarning.value = false
  emit('confirm', {
    courtName: props.courtName,
    slots: selectedSlots.value,
    reasons: {
      general:  { enabled: isGeneral.value,  category: generalCategory.value,  items: generalItems.value.filter(Boolean)  },
      internal: { enabled: isInternal.value, category: internalCategory.value, items: internalItems.value.filter(Boolean) },
    },
    note: note.value.trim(),
  })
}
</script>
 
<style scoped>
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,0.45);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  backdrop-filter: blur(3px);
}
.modal-card {
  background: #fff;
  border-radius: 20px;
  padding: 28px 32px;
  width: 500px;
  max-width: 95vw;
  max-height: 90vh;
  overflow-y: auto;
  box-shadow: 0 20px 60px rgba(0,0,0,0.2);
  font-family: 'Sarabun', sans-serif;
  animation: slideUp 0.25s ease;
}
@keyframes slideUp {
  from { transform: translateY(20px); opacity: 0; }
  to   { transform: translateY(0);    opacity: 1; }
}
 
/* Header */
.modal-header { display:flex; align-items:center; gap:10px; margin-bottom:16px; }
.modal-icon   { font-size:1.4rem; }
.modal-title  { font-size:1.2rem; font-weight:700; color:#1B5E20; flex:1; margin:0; }
.close-btn    { background:none; border:none; font-size:1.1rem; color:#999; cursor:pointer; padding:4px 8px; border-radius:8px; transition:background 0.15s; }
.close-btn:hover { background:#f0f0f0; }
 
/* Court tag */
.court-label  { margin-bottom:20px; }
.court-tag    { background:#E8F5E9; color:#1B5E20; font-weight:700; font-size:0.9rem; padding:6px 14px; border-radius:20px; display:inline-block; }
 
/* Section label */
.section-label { font-size:0.78rem; font-weight:700; color:#888; text-transform:uppercase; letter-spacing:0.05em; margin-bottom:10px; }
 
/* Time */
.time-range-row    { display:flex; align-items:flex-end; gap:12px; margin-bottom:24px; }
.time-select-group { display:flex; flex-direction:column; gap:6px; flex:1; }
.time-select-label { font-size:0.8rem; color:#555; font-weight:600; }
.time-select       { border:2px solid #C8E6C9; border-radius:10px; padding:10px 12px; font-size:0.95rem; font-family:'Sarabun',sans-serif; color:#1B5E20; font-weight:700; background:#F9FFF9; cursor:pointer; outline:none; transition:border-color 0.2s; }
.time-select:focus { border-color:#2E7D32; }
.range-arrow       { font-size:1.3rem; color:#aaa; padding-bottom:12px; flex-shrink:0; }
 
/* Slot preview */
.slot-preview  { display:flex; flex-wrap:wrap; gap:8px; margin-bottom:20px; }
.preview-slot  { padding:6px 14px; border-radius:20px; font-size:0.8rem; font-weight:700; transition:all 0.2s; }
.preview-slot.in-range  { background:#1B5E20; color:#fff; }
.preview-slot.out-range { background:#F5F5F5; color:#bbb; }
 
/* Summary */
.summary-box  { background:#FFF8E1; border:1px solid #FFE082; border-radius:10px; padding:12px 16px; font-size:0.9rem; color:#5D4037; display:flex; align-items:center; gap:8px; margin-bottom:20px; }
.summary-icon { font-size:1.1rem; }
 
/* Reason checkboxes */
.reason-checkbox-row {
  display: flex;
  gap: 24px;
  margin-bottom: 14px;
}
.reason-check-label {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 0.95rem;
  font-weight: 600;
  color: #444;
  cursor: pointer;
  padding: 8px 16px;
  border: 2px solid #ddd;
  border-radius: 10px;
  transition: border-color 0.15s, background 0.15s;
  user-select: none;
}
.reason-check-label input[type="checkbox"] {
  width: 18px;
  height: 18px;
  accent-color: #1B5E20;
  cursor: pointer;
}
.reason-check-label.active {
  border-color: #1B5E20;
  background: #F1F8E9;
  color: #1B5E20;
}

/* Reason warning */
.reason-warning {
  font-size: 0.82rem;
  color: #B71C1C;
  background: #FFEBEE;
  border: 1px solid #FFCDD2;
  border-radius: 8px;
  padding: 8px 12px;
  margin-bottom: 12px;
  display: flex;
  align-items: center;    /* 👈 เพิ่ม */
  gap: 8px;
}

/* Reason panel */
.reason-panel {
  border: 1.5px solid #C8E6C9;
  border-radius: 12px;
  padding: 16px;
  margin-bottom: 14px;
  background: #FAFFFE;
}
.reason-panel-title {
  font-size: 0.85rem;
  font-weight: 700;
  color: #1B5E20;
  margin-bottom: 10px;
}
 
/* Activity inputs */
.activity-input-row {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
}
.activity-input {
  flex: 1;
  border: 1.5px solid #ddd;
  border-radius: 8px;
  padding: 8px 12px;
  font-size: 0.9rem;
  font-family: 'Sarabun', sans-serif;
  color: #333;
  outline: none;
  transition: border-color 0.2s;
}
.activity-input:focus { border-color: #2E7D32; }
.btn-remove-item {
  background: none;
  border: none;
  color: #aaa;
  cursor: pointer;
  font-size: 0.9rem;
  padding: 4px 6px;
  border-radius: 6px;
  transition: color 0.15s, background 0.15s;
}
.btn-remove-item:hover { color: #B71C1C; background: #FFEBEE; }
 
.btn-add-item {
  background: none;
  border: 1.5px dashed #A5D6A7;
  color: #2E7D32;
  border-radius: 8px;
  padding: 7px 14px;
  font-size: 0.82rem;
  font-family: 'Sarabun', sans-serif;
  font-weight: 700;
  cursor: pointer;
  transition: background 0.15s;
  margin-top: 2px;
}
.btn-add-item:hover { background: #E8F5E9; }
 
/* Note */
.note-group    { display:flex; flex-direction:column; gap:6px; margin-bottom:24px; }
.note-textarea { border:2px solid #C8E6C9; border-radius:10px; padding:10px 12px; font-size:0.88rem; font-family:'Sarabun',sans-serif; color:#333; resize:vertical; outline:none; transition:border-color 0.2s; width:100%; box-sizing:border-box; }
.note-textarea:focus { border-color:#2E7D32; }
.note-textarea::placeholder { color:#bbb; }
 
/* Actions */
.modal-actions { display:flex; gap:12px; justify-content:flex-end; }
.btn-cancel {
  background: none;
  color: #1B5E20;
  border: none;
  padding: 10px 20px;
  border-radius: 10px;
  font-size: 0.9rem;
  font-family: 'Sarabun', sans-serif;
  cursor: pointer;
  font-weight: 700;
  text-decoration: underline;
  transition: opacity 0.15s;
}
.btn-cancel:hover { opacity: 0.7; }
.btn-confirm {
  background: #1B5E20;
  color: #fff;
  border: none;
  padding: 10px 24px;
  border-radius: 10px;
  font-size: 0.9rem;
  font-family: 'Sarabun', sans-serif;
  cursor: pointer;
  font-weight: 700;
  letter-spacing: 0.03em;
  transition: background 0.15s, opacity 0.15s;
}
.btn-confirm:hover:not(:disabled) { background: #2E7D32; }
.btn-confirm:disabled { opacity: 0.4; cursor: not-allowed; }
</style>