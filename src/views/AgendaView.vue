<template>
    <section>
        <h1>Encontre um evento público</h1>
        <p>Consulta à agenda da Câmara. Salvar não realiza inscrição.</p>

        <ul>
            <li v-for="situacao in situacoes" :key="situacao.cod">
                {{ situacao.cod }} - {{ situacao.nome }}
            </li>
        </ul>
    </section>
</template>

<script setup>
import { ref } from 'vue';
import { listarSituacoesEvento } from '@/services/camara';

const situacoes = ref([]);

listarSituacoesEvento()
    .then((resultado) => {
        situacoes.value = resultado;
    })
    .catch((erro) => {
        console.error('Falha ao consultar situações:', erro);
    });
</script>

<style scoped>

</style>