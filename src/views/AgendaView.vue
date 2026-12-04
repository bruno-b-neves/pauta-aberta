<template>
    <section>
        <h1>Encontre um evento público</h1>
        <p>Consulta à agenda da Câmara. Salvar não realiza inscrição.</p>
    </section>
</template>

<script setup>
import { listarSituacoesEvento } from '@/services/camara';

listarSituacoesEvento().then((res) => {
    console.log('A função listarSituacoesEvento foi chamada.');
});
</script>

<style scoped>

</style>