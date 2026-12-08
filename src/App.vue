<script setup>
import { useEventosSalvos } from '@/composables/useEventosSalvos';

const { totalSalvos } = useEventosSalvos();
</script>

<template>
  <header class="site-header">
    <div class="container header-content">
      <RouterLink to="/agenda">Pauta Aberta</RouterLink>
      <nav aria-label="Navegação principal">
        <RouterLink to="/agenda">Agenda</RouterLink>
        <RouterLink to="/salvos">Salvos ({{ totalSalvos }})</RouterLink>
        <RouterLink to="/sobre-os-dados">Sobre os dados</RouterLink>
      </nav>
    </div>
  </header>
  <main class="container main-content">
    <RouterView />
  </main>
</template>

<style scoped>
  .site-header {
    background-color: var(--color-white);
    display: flex;
    align-items: center;
    justify-content: start;
    padding-block: var(--space-16);
  }

  .header-content {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    align-items: start;
    gap: var(--space-16);
  }

  .main-content {
    padding-block: var(--space-24);
  }

  nav {
    display: flex;
    flex-direction: column;
    flex-wrap: nowrap;
    gap: var(--space-16);
  }

    header a, nav a {
    text-decoration: none;
    color: var(--text-gray-dark);
  }

  nav .router-link-exact-active {
    font-weight: 700;
    text-decoration: underline;
    color: var(--text-dark);
  }

  @media (min-width: 1024px) {
    .header-content {
      flex-direction: row;
      align-items: center;
    }

    nav {
      flex-wrap: wrap;
      flex-direction: row;
    }
  }
</style>
