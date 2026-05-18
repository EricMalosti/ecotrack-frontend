document.addEventListener("DOMContentLoaded", function() {
    carregarGraficoGlobal();
});

function carregarGraficoGlobal() {
    const token = localStorage.getItem('usuarioToken');

    if (!token) {
        alert("Acesso negado. Faça login.");
        window.location.href = 'login.html';
        return;
    }

        fetch('https://ecotrack-d9b4.onrender.com/api/transacoes', {
        headers: { 'Authorization': 'Bearer ' + token }
    })
    .then(resposta => {
        if (resposta.status === 403) throw new Error("Sem permissão de Admin");
        return resposta.json();
    })
    .then(listaGeral => {
        const materiaisGlobais = {};
        let totalQuilosCidade = 0;

        // Junta todo o lixo da cidade em uma conta só
        listaGeral.forEach(transacao => {
            let nomeMaterial = transacao.material.nome;
            let peso = transacao.pesoKg;
            
            totalQuilosCidade += peso;

            if (materiaisGlobais[nomeMaterial]) {
                materiaisGlobais[nomeMaterial] += peso;
            } else {
                materiaisGlobais[nomeMaterial] = peso;
            }
        });

        // Atualiza um texto na tela com o peso total (se você tiver essa tag no HTML)
        const spanTotal = document.getElementById('totalKgsCidade');
        if (spanTotal) spanTotal.innerText = totalQuilosCidade.toFixed(1);

        const nomesMateriais = Object.keys(materiaisGlobais);
        const pesosTotais = Object.values(materiaisGlobais);

        if (nomesMateriais.length > 0) {
            desenharGraficoAdmin(nomesMateriais, pesosTotais);
        }
    })
    .catch(erro => console.error("Erro no painel Admin:", erro));
}

// 2. Desenha o Gráfico (Desta vez, um Gráfico de Pizza/Doughnut!)
function desenharGraficoAdmin(nomes, pesos) {
    const canvasAdmin = document.getElementById('graficoAdmin');
    if (!canvasAdmin) return;

    new Chart(canvasAdmin.getContext('2d'), {
        type: 'doughnut', // 'pie' ou 'doughnut' ficam incríveis para o Admin
        data: {
            labels: nomes,
            datasets: [{
                data: pesos,
                backgroundColor: ['#2ecc71', '#3498db', '#f1c40f', '#e74c3c', '#9b59b6']
            }]
        },
        options: { responsive: true }
    });
}