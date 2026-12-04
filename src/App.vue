<script setup></script>

<template>
  <header>
    <nav aria-label="Navegação principal">
      <RouterLink to="/agenda">Pauta Aberta</RouterLink>
      <RouterLink to="/evento">Eventos</RouterLink>
      <RouterLink to="/salvos">Salvos</RouterLink>
      <RouterLink to="/sobre-dados">Sobre os dados</RouterLink>
    </nav>
  </header>
  <main>
    <RouterView />
  </main>
</template>

<style scoped>
  nav {
    display: flex;
    flex-wrap: wrap;
    gap: 1rem;
  }

  nav .router-link-active {
    font-weight: 700;
    text-decoration: underline;
  }
</style>
