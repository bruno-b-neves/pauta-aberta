<script setup></script>

<template>
  <header>
    <RouterLink to="/agenda">Pauta Aberta</RouterLink>
    <nav aria-label="Navegação principal">
      <RouterLink to="/agenda">Agenda</RouterLink>
      <RouterLink to="/salvos">Salvos</RouterLink>
      <RouterLink to="/sobre-os-dados">Sobre os dados</RouterLink>
    </nav>
  </header>
  <main>
    <RouterView />
  </main>
</template>

<style scoped>
  header {
    display: flex;
    flex-direction: row;
    justify-content: space-between;
    align-items: center;
    gap: var(--space-16);
    padding: var(--space-16);

    background-color: var(--color-white);
  }

  nav {
    display: flex;
    flex-wrap: wrap;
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
</style>
