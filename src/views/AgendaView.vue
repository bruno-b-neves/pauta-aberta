<template>
    <section>
        <h1>Encontre um evento público</h1>
        <p>Consulta à agenda da Câmara. Salvar não realiza inscrição.</p>

        <template v-if="carregando">
            <p role="status">Carregando...</p>
        </template>
        <template v-else-if="mensagemErro">
            <p role="alert">{{ mensagemErro }}</p>
        </template>
        <ul v-else>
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
const carregando = ref(true);
const mensagemErro = ref('');

listarSituacoesEvento()
    .then((resultado) => {
        situacoes.value = resultado;
    })
    .catch((erro) => {
        console.error('Falha ao consultar situações:', erro);
        mensagemErro.value = 'Falha ao consultar situações. Tente novamente mais tarde.';
    })
    .finally(() => {
        carregando.value = false;
    });
</script>

<style scoped>

</style>