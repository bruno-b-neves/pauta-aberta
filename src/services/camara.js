import { calcularEsperaRetryAfter } from '@/utils/http';

const BASE_URL = 'https://dadosabertos.camara.leg.br/api/v2'
const DURACAO_CACHE_SITUACOES = 24 * 60 * 60 * 1000;
const DURACAO_CACHE_EVENTOS = 5 * 60 * 1000;

const cacheEventos = new Map(); // Cache para armazenar os resultados de eventos com base na URL da requisição
let cacheSituacoes = null;

// Função para listar as situações de evento
export async function listarSituacoesEvento() {
    // Verifica se há dados em cache e se ainda são válidos
    if (
        cacheSituacoes &&
        Date.now() < cacheSituacoes.expiraEm
    ) {
        return structuredClone(cacheSituacoes.dados);
    }

    const sinal = AbortSignal.timeout(10_000);

    try {
        // Faz a requisição para a API de situações de evento
        const response = await fetch(`${BASE_URL}/referencias/situacoesEvento`, {
            headers: {
                Accept: "application/json",
            },
            credentials: "omit",
            signal: sinal,
        });

        if (response.status === 429) {
            let erro = new Error('Limite temporário e consultas.');

            erro.status = 429;
            erro.retryAfterMs = calcularEsperaRetryAfter(response.headers.get('Retry-After'));
            throw erro;
        }

        // Verifica se a resposta da API não foi bem-sucedida (status diferente de 2xx)
        if (!response.ok) {
            const erro = new Error(
                `Erro ao consultar dados: ${response.status} ${response.statusText}`
            );

            erro.status = response.status;
            throw erro;
        }

        // Converte a resposta da API para JSON
        const data = await response.json();

        // Valida se os dados retornados pela API estão no formato esperado (objeto com propriedade "dados" que é um array)
        if (!data || !Array.isArray(data.dados)) {
            throw new Error('A API retornou situações em um formato inesperado.');
        }

        // Mapeia os itens retornados pela API para garantir que cada item seja um objeto válido com propriedades "cod" e "nome" válidas
        const situacoes = data.dados.map((item) => {

            // Valida se o item é um objeto e se possui as propriedades "cod" e "nome" válidas
            if (!item || typeof item !== 'object') {
                throw new Error(`
                    A API retornou uma situação com dados inesperados: ${JSON.stringify(item)}
                `);
            } else if (typeof item.cod !== 'string' || item.cod.trim() === '') {
                throw new Error(`
                    A API retornou uma situação com código inválido: ${item.cod}`
                );
            } else if (typeof item.nome !== 'string' || item.nome.trim() === '') {
                throw new Error(`
                    A API retornou uma situação com nome inválido: ${item.nome}`
                );
            }

            // Retorna um novo objeto com as propriedades do item original, mas com o nome limpo (sem espaços em branco no início e no final)
            return {
                ...item,
                nome: item.nome.trim()
            };
        });

        // Armazena os dados de situações no cache com a data de expiração definida
        cacheSituacoes = {
            dados: situacoes,
            expiraEm: Date.now() + DURACAO_CACHE_SITUACOES,
        };

        // Retorna uma cópia estruturada dos dados de situações para evitar mutações externas
        return structuredClone(situacoes);
    } catch (erro) {
        // Se a operação foi abortada, lança o motivo do abortamento
        if (sinal.aborted) {
            throw sinal.reason;
        }

        // Lança o erro capturado durante a operação de busca
        throw erro;
    }
}

// Função para listar eventos com base em parâmetros de data, página e situação
export async function listarEventos(
    { dataInicio, dataFim, pagina = 1, codSituacao = '' },
    { signal } = {},
) {
    const url = new URL(`${BASE_URL}/eventos`); // Cria uma URL para a API de eventos

    // Adiciona os parâmetros de consulta à URL
    url.search = new URLSearchParams({
        dataInicio,
        dataFim,
        pagina: String(pagina),
        itens: '10',
        ordem: 'ASC',
        ordenarPor: 'dataHoraInicio',
    });

    // Adiciona o parâmetro codSituacao à URL apenas se ele não estiver vazio
    if (codSituacao !== '') {
        url.searchParams.set('codSituacao', codSituacao);
    }

    // Verifica se o sinal de abortamento foi fornecido e lança um erro se a operação foi abortada
    signal?.throwIfAborted();

    const chave = url.href;
    const entrada = cacheEventos.get(chave);

    // Se houver uma entrada válida no cache, retorna uma cópia estruturada do resultado
    if (entrada && Date.now() < entrada.expiraEm) {
        return structuredClone(entrada.resultado);
    }

    // Se a entrada no cache estiver vencida, remove-a do cache
    cacheEventos.delete(chave);

    // Define um limite de tempo para a operação de busca (10 segundos)
    const limite = AbortSignal.timeout(10_000);

    // Combina o sinal de abortamento fornecido com o limite de tempo usando AbortSignal.any
    const sinal = signal
        ? AbortSignal.any([signal, limite])
        : limite;

    // Tenta buscar os eventos da API e processar a resposta
    try {
        const response = await fetch(url, { // Faz a requisição para a API de eventos
            headers: {
                Accept: 'application/json',
            },
            credentials: 'omit',
            signal: sinal,
        });

        if (response.status === 429) {
            let erro = new Error('Limite temporário e consultas.');

            erro.status = 429;
            erro.retryAfterMs = calcularEsperaRetryAfter(response.headers.get('Retry-After'));
            throw erro;
        }

        if (!response.ok) {
            const erro = new Error(
                `Erro ao consultar dados: ${response.status} ${response.statusText}`
            );

            erro.status = response.status;
            throw erro;
        }

        const data = await response.json();

        // Valida se os dados retornados pela API estão no formato esperado
        if (
            !data ||
            !Array.isArray(data.dados) ||
            !Array.isArray(data.links)
        ) {
            throw new Error(
                'A API retornou eventos em um formato inesperado.',
            );
        }

        // Cria um objeto resultado contendo os dados e links retornados pela API
        const resultado = {
            dados: data.dados,
            links: data.links,
            consultadoEm: new Date().toISOString(),
        };

        // Limpa o cache de eventos vencidos
        limparCacheEventosVencidos();

        // Armazena o resultado no cache com a chave correspondente e define a expiração
        cacheEventos.set(chave, {
            resultado,
            expiraEm: Date.now() + DURACAO_CACHE_EVENTOS,
        });

        // Retorna uma cópia estruturada do resultado para evitar mutações externas
        return structuredClone(resultado);
    } catch (erro) {
        // Se a operação foi abortada, lança o motivo do abortamento
        if (sinal.aborted) {
            throw sinal.reason;
        }

        // Lança o erro capturado durante a operação de busca
        throw erro;
    }
}

// Função para obter detalhes de um evento específico pelo ID
export async function obterEvento(id, { signal } = {}) {
    // Valida se o ID fornecido é um número inteiro seguro e positivo
    if (!Number.isSafeInteger(id) || id <= 0) {
        throw new Error('ID de evento inválido.');
    }

    signal?.throwIfAborted(); // Verifica se o sinal de abortamento foi fornecido e lança um erro se a operação foi abortada

    const url = new URL(`${BASE_URL}/eventos/${id}`); // Cria uma URL para a API de eventos com o ID específico
    const chave = url.href; // Obtém a chave do cache com base na URL
    const entrada = cacheEventos.get(chave); // Verifica se há uma entrada no cache para o evento específico

    // Se houver uma entrada válida no cache, retorna uma cópia estruturada do resultado
    if (entrada && Date.now() < entrada.expiraEm) {
        return structuredClone(entrada.resultado);
    }

    cacheEventos.delete(chave); // Se a entrada no cache estiver vencida, remove-a do cache

    let limite = AbortSignal.timeout(10_000); // 10 segundos

    // Combina o sinal de abortamento fornecido com o limite de tempo usando AbortSignal.any
    const sinal = signal ? AbortSignal.any([signal, limite]) : limite;

    // Tenta buscar os detalhes do evento da API e processar a resposta
    try {
        const response = await fetch(`${BASE_URL}/eventos/${id}`, { // Faz a requisição para a API de eventos com o ID específico
            headers: {
                Accept: "application/json",
            },
            credentials: "omit",
            signal: sinal,
        });

        if (response.status === 429) {
            let erro = new Error('Limite temporário e consultas.');

            erro.status = 429;
            erro.retryAfterMs = calcularEsperaRetryAfter(response.headers.get('Retry-After'));
            throw erro;
        }

        // Verifica se a resposta da API retornou um status 404 (evento não encontrado)
        if (response.status === 404) {
            let erro = new Error('Evento não encontrado');
            erro.status = 404;
            throw erro;
        }

        // Verifica se a resposta da API não foi bem-sucedida (status diferente de 2xx)
        if (!response.ok) {
            const erro = new Error(
                `Erro ao consultar dados: ${response.status} ${response.statusText}`
            );

            erro.status = response.status;
            throw erro;
        }
        // Converte a resposta da API para JSON
        const data = await response.json();

        // Valida se os dados retornados pela API estão no formato esperado (objeto com propriedade "dados")
        if (
            !data ||
            data.dados === null ||
            typeof data.dados !== 'object' ||
            Array.isArray(data.dados)
        ) {
            throw new Error('A API retornou o detalhe do evento em um formato inesperado.');
        }

        const resultado = data.dados; // Obtém os detalhes do evento a partir da propriedade "dados"

        limparCacheEventosVencidos(); // Limpa o cache de eventos vencidos

        cacheEventos.set(chave, { // Armazena o resultado no cache com a chave correspondente e define a expiração
            resultado,
            expiraEm: Date.now() + DURACAO_CACHE_EVENTOS,
        });

        return structuredClone(resultado); // Retorna uma cópia estruturada do resultado para evitar mutações externas
    } catch (erro) {
        // Se a operação foi abortada, lança o motivo do abortamento
        if (sinal.aborted) {
            throw sinal.reason;
        }

        // Lança o erro capturado durante a operação de busca
        throw erro;
    }
}

// Função para limpar o cache de eventos vencidos
const limparCacheEventosVencidos = () => {
    const agora = Date.now(); // Obtém o timestamp atual em milissegundos

    // Itera sobre o cache de eventos e remove entradas vencidas
    for (const [chave, entrada] of cacheEventos) {
        // Verifica se a entrada do cache expirou
        if (entrada.expiraEm <= agora) {
            cacheEventos.delete(chave);
        }
    }
}