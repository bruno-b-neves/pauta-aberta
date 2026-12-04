<script setup></script>

<template>
  <header class="site-header">
    <div class="container header-content">
      <RouterLink to="/agenda">Pauta Aberta</RouterLink>
      <nav aria-label="Navegação principal">
        <RouterLink to="/agenda">Agenda</RouterLink>
        <RouterLink to="/salvos">Salvos</RouterLink>
        <RouterLink to="/sobre-os-dados">Sobre os dados</RouterLink>
      </nav>
    </div>
  </header>
  <main class="main-content">
    <RouterView />
  </main>
</template>

<style scoped>
  .site-header {
    background-color: var(--color-white);
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: start;
  }

  .header-content {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    align-items: start;
  }

  nav {
    display: flex;
    flex-direction: column;
    flex-wrap: nowrap;
    gap: var(--space-16);
  }

  @media (min-width: 1024px) {
    .site-header {
      height: 60px;
    }

    .header-content {
      flex-direction: row;
      align-items: center;
    }

    nav {
      flex-wrap: wrap;
      flex-direction: row;
    }

    .main-content {
      padding: var(--space-24) 0;
    }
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
