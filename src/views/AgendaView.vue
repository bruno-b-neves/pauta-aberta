<template>
    <section>
        <h1>Encontre um evento público</h1>
        <p>Consulta à agenda da Câmara. Salvar não realiza inscrição.</p>
    </section>
</template>

<script setup>
import { listarSituacoesEvento } from '@/services/camara';

listarSituacoesEvento()
    .then((situacoes) => {
        console.log('Situações de evento:', situacoes);
    })
    .catch((erro) => {
        console.error('Falha ao consultar situações:', erro);
    });
</script>

<style scoped>

</style>