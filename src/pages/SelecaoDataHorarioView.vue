<script setup>
import '@/styles/selecaoDataHorario.css'
import '@/styles/button.css'
import { ref } from 'vue'
import { useRouter } from 'vue-router'
const router = useRouter()

const selectedDay = ref(14)
const selectedTime = ref('12:00')

const days = [
  ...Array.from({ length: 30 }, (_, i) => i + 1)
]

const timeSlots = [
  '08:00', '09:00', '10:00', '11:00',
  '12:00', '13:00', '14:00', '15:00', '16:00'
]

const unavailable = ['08:00', '09:00']
const selectDay = (day) => { selectedDay.value = day }
const selectTime = (time) => {
  if (!unavailable.includes(time)) selectedTime.value = time
}
const handleNext = () => {
  router.push('/dados-contato')
}
</script>

<template>
    <div class="mobile-container">
  <div class="data-page">
    <header class="header">
      <router-link to="/agendamento-servico" class="back-btn">←</router-link>
      <div class="logo">NailDiary</div>
      <div class="progress-bar">
        <div class="progress"></div>
      </div>
    </header>
     
    <div class="step-title">Selecione data e horário</div>
   

    <!-- Calendário -->
    <div class="calendar">
      <div class="calendar-header">
        <button>←</button>
        <div class="calendar-title">Junho 2023</div>
        <button>→</button>
      </div>

      <div class="week-days">
        <div>D</div>
        <div>S</div>
        <div>T</div>
        <div>Q</div>
        <div>Q</div>
        <div>S</div>
        <div>S</div>
      </div>

      <div class="days-grid">
        <div
          v-for="day in days"
          :key="day"
          class="day"
          :class="{ selected: selectedDay === day }"
          @click="selectDay(day)"
        >
          {{ day }}
        </div>
      </div>
    </div>

    <!-- Horários -->
    <div class="time-slots">
      <div class="time-title">Horários disponíveis</div>
      <div class="time-grid">
        <div
          v-for="time in timeSlots"
          :key="time"
          class="time-slot"
          :class="{
            selected: selectedTime === time,
            unavailable: unavailable.includes(time)
          }"
          @click="selectTime(time)"
        >
          {{ time }}
        </div>
      </div>
    </div>
    <button class="btn-primary" @click="handleNext">Continuar</button>

    
  </div>
  </div>
</template>
