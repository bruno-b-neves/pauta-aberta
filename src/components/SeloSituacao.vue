
<script setup>
import { computed } from 'vue';

const props = defineProps({
    nome: {
        type: String,
        default: '',
    },
})

const texto = computed(() => {
    let nome = typeof props.nome === 'string'
        ? props.nome.trim()
        : '';

    return nome || 'Não informada';
});

const cancelada = computed(() => {
    return texto.value.toLocaleLowerCase('pt-BR') == 'cancelada';
})
</script>

<template>
    <span class="selo-situacao" :class="{ 'selo-situacao-cancelada': cancelada }">
        {{ texto }}
    </span>
</template>

<style scoped>
.selo-situacao {
    display: inline-flex;
    max-width: 100%;
    overflow-wrap: anywhere;
    padding: var(--space-4) var(--space-8);
    border-radius: 4px;
    font-size: 0.875rem;
    line-height: 1.25rem;
    color: var(--color-secondary);
    background-color: var(--color-light);
    
}

.selo-situacao-cancelada {
    color: var(--color-error);
    background-color: var(--color-error-light);
}
</style>