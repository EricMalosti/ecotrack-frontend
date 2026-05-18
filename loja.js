document.addEventListener("DOMContentLoaded", function() {
    carregarSaldo();
    carregarVitrine();
});

// 1. Busca o saldo com um efeito suave
function carregarSaldo() {
    const token = localStorage.getItem('usuarioToken');
    const usuarioId = localStorage.getItem('usuarioId');

    if (!token) {
        window.location.href = 'login.html';
        return;
    }

    fetch(`https://ecotrack-d9b4.onrender.com/api/transacoes/usuario/${usuarioId}/pontos`, {
        headers: { 'Authorization': 'Bearer ' + token }
    })
    .then(res => res.json())
    .then(saldo => {
        const elementoSaldo = document.getElementById('saldoAtualLoja');
        // Efeito de contagem rápida para o saldo (opcional, mas fica legal)
        elementoSaldo.innerText = saldo || 0;
    })
    .catch(e => console.error("Erro ao buscar saldo:", e));
}

// 2. Busca os prêmios e cria cards mais dinâmicos
function carregarVitrine() {
    const token = localStorage.getItem('usuarioToken');

    fetch('https://ecotrack-d9b4.onrender.com/api/premios', {
        headers: { 'Authorization': 'Bearer ' + token }
    })
    .then(res => res.json())
    .then(listaPremios => {
        const vitrine = document.getElementById('vitrinePremios');
        vitrine.innerHTML = ''; 

        if (listaPremios.length === 0) {
            vitrine.innerHTML = `
                <div style="text-align:center; color: #bdc3c7; width: 100%;">
                    <p style="font-size: 50px;">📦</p>
                    <p>A lojinha está vazia no momento. Volte logo!</p>
                </div>`;
            return;
        }

        listaPremios.forEach(premio => {
            const card = document.createElement('div');
            card.className = "card-premio"; // Usando classe para o CSS que faremos
            
            // Verifica se tem estoque para mudar o visual do botão
            const temEstoque = premio.estoque > 0;

            card.innerHTML = `
                <div class="premio-icon">🎁</div>
                <h3>${premio.nome}</h3>
                <p class="preco">💎 ${premio.custoEmPontos} pts</p>
                <p class="estoque">${temEstoque ? `Estoque: ${premio.estoque}` : '❌ Esgotado'}</p>
                <button 
                    onclick="${temEstoque ? `confirmarResgate(${premio.id}, '${premio.nome}', ${premio.custoEmPontos})` : ''}" 
                    class="btn-resgatar" 
                    ${!temEstoque ? 'disabled' : ''}>
                    ${temEstoque ? 'Resgatar' : 'Indisponível'}
                </button>
            `;
            vitrine.appendChild(card);
        });
    })
    .catch(e => {
        console.error("Erro na vitrine:", e);
        vitrine.innerHTML = '<p>⚠️ Erro ao conectar com a loja.</p>';
    });
}

// 3. NOVIDADE: Janela de Confirmação antes de gastar os pontos
function confirmarResgate(idPremio, nomePremio, custo) {
    Swal.fire({
        title: 'Confirmar Resgate?',
        text: `Você quer trocar ${custo} pontos por: ${nomePremio}?`,
        icon: 'question',
        showCancelButton: true,
        confirmButtonColor: '#2ecc71',
        cancelButtonColor: '#95a5a6',
        confirmButtonText: 'Sim, resgatar!',
        cancelButtonText: 'Agora não'
    }).then((result) => {
        if (result.isConfirmed) {
            executarResgate(idPremio);
        }
    });
}

// 4. Executa a chamada ao Java
function executarResgate(idPremio) {
    const token = localStorage.getItem('usuarioToken');
    const usuarioId = localStorage.getItem('usuarioId');

    const dadosResgate = {
        usuario: { id: usuarioId },
        premio: { id: idPremio }
    };

    // Feedback visual de "processando"
    Swal.showLoading();

    fetch('https://ecotrack-d9b4.onrender.com/api/resgates/solicitar', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + token
        },
        body: JSON.stringify(dadosResgate)
    })
    .then(async res => {
        if (res.ok) {
            Swal.fire({
                title: 'Resgate Concluído!',
                text: 'Seu prêmio foi reservado. Verifique seu e-mail ou histórico.',
                icon: 'success',
                confirmButtonColor: '#2ecc71'
            });
            carregarSaldo();
            carregarVitrine();
        } else {
            const msgErro = await res.text();
            Swal.fire({
                title: 'Não foi possível resgatar',
                text: msgErro,
                icon: 'error',
                confirmButtonColor: '#e74c3c'
            });
        }
    })
    .catch(e => {
        Swal.fire('Erro', 'Falha na comunicação com o servidor', 'error');
    });
}