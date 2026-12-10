
<script setup>
defineProps({
    nome: {
        type: String,
        required: true
    },
    situacaoClass: {
        type: String,
        required: true
    }
})
</script>

<template>
    <p :class="nome == 'Cancelada' ? 'selo-situacao-cancelada' : 'selo-situacao'">
        <span v-if="nome != ''" >
            {{ nome }}
        </span>
        <span v-else >
            Não informada
        </span>
    </p>
</template>

<style scoped>
.selo-situacao,
.selo-situacao-cancelada {
    display: inline-flex;
    max-width: 100%;
    flex-wrap: wrap;
}

.selo-situacao > span {
    font-size: 0.875rem;
    line-height: 1.25rem;
    padding: var(--space-4) var(--space-8);
    border-radius: 4px;
    color: var(--color-secondary);
    background-color: var(--color-light);
}

.selo-situacao-cancelada > span {
    font-size: 0.875rem;
    line-height: 1.25rem;
    padding: var(--space-4) var(--space-8);
    border-radius: 4px;
    color: var(--color-error);
    background-color: var(--color-error-light);
}
</style>