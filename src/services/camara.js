const BASE_URL = 'https://dadosabertos.camara.leg.br/swagger/api.html'

export async function listarSituacoesEvento() {
    const response = await fetch(`${BASE_URL}/eventos/situacoes`, {
        headers: {
            Accept: "application/json",
        },
        credentials: "omit",
    });

    if (!response.ok) {
        throw new Error(`Erro ao listar situações de evento: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    return data.dados;
}

{
}