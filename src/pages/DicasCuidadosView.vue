<script setup>
import '@/styles/dicasCuidados.css'

// Dicas mockadas (posteriormente podem vir da API)
const tips = [
  {
    title: 'Hidratação de Cutículas',
    description:
      'Aprenda a manter suas cutículas hidratadas e saudáveis para evitar ressecamento e descamação...',
    image: '💧',
  },
  {
    title: 'Cuidados com Alongamento',
    description:
      'Dicas essenciais para manter seu alongamento de gel perfeito por mais tempo...',
    image: '✨',
  },
  {
    title: 'Como fazer o esmalte durar mais',
    description:
      'Truques simples para manter sua manicure impecável por até 2 semanas...',
    image: '💅',
  },
  {
    title: 'Fortaleça unhas fracas',
    description:
      'Alimentação e cuidados que ajudam a fortalecer unhas quebradiças...',
    image: '🌿',
  },
]

const readTip = (title) => {
  alert(`📰 Ler mais sobre: ${title}`)
}
</script>

<template>
  <div class="mobile-container">
  <div class="dicas-page">
    <header class="header">
      <div class="logo">NailDiary</div>
      <div class="search-bar">
        <input type="text" placeholder="Buscar dicas..." />
      </div>
    </header>

    <main class="tips-container">
      <div class="section-title">Dicas de Cuidados com as Unhas</div>

      <div
        v-for="(tip, index) in tips"
        :key="index"
        class="tip-card"
      >
        <div class="tip-image">{{ tip.image }}</div>
        <div class="tip-info">
          <div class="tip-title">{{ tip.title }}</div>
          <div class="tip-excerpt">{{ tip.description }}</div>
          <button class="btn-read" @click="readTip(tip.title)">Ler mais</button>
        </div>
      </div>
    </main>
  </div>
  </div>
</template>
