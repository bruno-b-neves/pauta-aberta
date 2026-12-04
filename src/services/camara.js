const BASE_URL = 'https://dadosabertos.camara.leg.br/api/v2'

export async function listarSituacoesEvento() {
    const response = await fetch(`${BASE_URL}/referencias/situacoesEvento`, {
        headers: {
            Accept: "application/json",
        },
        credentials: "omit",
    });

    if (!response.ok) {
        throw new Error(`Erro ao listar situações de evento: ${response.status} ${response.statusText}`);
    }

    // const data = await response.json();
    const data = { dados: null }; // Simulando uma resposta inesperada para teste

    if (!data || !Array.isArray(data.dados)) {
        throw new Error('A API retornou situações em um formato inesperado.');
    }

    return data.dados;
}