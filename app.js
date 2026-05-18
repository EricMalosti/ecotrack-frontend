document.addEventListener("DOMContentLoaded", function() {
    carregarDashboard();
});

function carregarDashboard() {
    const token = localStorage.getItem('usuarioToken');
    const usuarioId = localStorage.getItem('usuarioId');
    const usuarioNome = localStorage.getItem('usuarioNome');

    if (!token || !usuarioId) {
        window.location.href = 'login.html';
        return;
    }

    const spanNome = document.getElementById('nomeUsuario');
    if (spanNome) {
        spanNome.innerText = usuarioNome || 'Usuário';
    }

    const headersConfig = {
        'Authorization': 'Bearer ' + token,
        'Content-Type': 'application/json'
    };

    document.getElementById('saldoPontos').innerText = '...';
    document.getElementById('totalReciclado').innerText = '...';
    document.getElementById('totalTransacoes').innerText = '...';

    const buscaPontos = fetch(`https://ecotrack-d9b4.onrender.com/api/transacoes/usuario/${usuarioId}/pontos`, { headers: headersConfig });
    const buscaHistorico = fetch(`https://ecotrack-d9b4.onrender.com/api/transacoes/usuario/${usuarioId}`, { headers: headersConfig });

    Promise.all([buscaPontos, buscaHistorico])
        .then(async (respostas) => {
            const [resPontos, resHistorico] = respostas;

            if (resPontos.status === 403 || resHistorico.status === 403) {
                Swal.fire({
                    icon: 'warning',
                    title: 'Sessão Expirada',
                    text: 'Por favor, faça login novamente.',
                    confirmButtonColor: '#3498db'
                }).then(() => {
                    localStorage.clear();
                    window.location.href = 'login.html';
                });
                return;
            }

            const saldoReal = await resPontos.json();
            const listaTransacoes = await resHistorico.json();

            const totalKg = listaTransacoes.reduce((sum, t) => sum + (Number(t.pesoKg) || 0), 0);
            const materiaisAgrupados = {};

            listaTransacoes.forEach(t => {
                const nomeMaterial = t.material?.nome || 'Indefinido';
                const peso = Number(t.pesoKg) || 0;
                materiaisAgrupados[nomeMaterial] = (materiaisAgrupados[nomeMaterial] || 0) + peso;
            });

            document.getElementById('saldoPontos').innerText = saldoReal || 0;
            document.getElementById('totalReciclado').innerText = totalKg.toFixed(1) + ' kg';
            document.getElementById('totalTransacoes').innerText = listaTransacoes.length;

            popularRecentes(listaTransacoes.slice(0, 4));

            if (Object.keys(materiaisAgrupados).length) {
                desenharGrafico(Object.keys(materiaisAgrupados), Object.values(materiaisAgrupados));
            } else {
                const canvas = document.getElementById('meuGrafico');
                if (canvas) {
                    canvas.parentElement.innerHTML = `
                        <div style="text-align:center; padding: 40px; color: #64748b;">
                            <p style="font-size: 36px; margin-bottom: 16px;">🌿</p>
                            <p>Comece sua primeira reciclagem para ver o gráfico aqui.</p>
                        </div>`;
                }
            }
        })
        .catch(erro => {
            console.error('Erro no dashboard:', erro);
            Swal.fire('Erro', 'Não conseguimos carregar seus dados agora.', 'error');
        });
}

function popularRecentes(transacoes) {
    const lista = document.getElementById('listaRecente');
    if (!lista) return;

    if (!transacoes || transacoes.length === 0) {
        lista.innerHTML = `
            <li class="recent-item">
                <div>
                    <strong>Ainda não há entregas</strong>
                    <small>Registre sua primeira reciclagem e ela aparecerá aqui.</small>
                </div>
                <span class="pill">0</span>
            </li>`;
        return;
    }

    lista.innerHTML = transacoes.map(t => {
        const data = t.dataEntrega ? new Date(t.dataEntrega).toLocaleDateString('pt-BR') : 'Sem data';
        return `
            <li class="recent-item">
                <div>
                    <strong>${t.material?.nome || 'Material desconhecido'}</strong>
                    <small>${t.pontoColeta?.nomeLocal || 'Ecoponto indefinido'} · ${data}</small>
                </div>
                <span class="pill">${Number(t.pesoKg || 0).toFixed(1)} kg</span>
            </li>`;
    }).join('');
}

function desenharGrafico(nomes, pesos) {
    const canvas = document.getElementById('meuGrafico');
    if (!canvas) return;

    if (window.chartInstance) {
        window.chartInstance.destroy();
    }

    window.chartInstance = new Chart(canvas.getContext('2d'), {
        type: 'bar',
        data: {
            labels: nomes,
            datasets: [{
                label: 'Quilos',
                data: pesos,
                backgroundColor: ['#2ecc71', '#3498db', '#f1c40f', '#e67e22', '#9b59b6'],
                borderColor: ['#219653', '#1d6fa5', '#d4af37', '#c45f14', '#7d3b8a'],
                borderWidth: 2,
                borderRadius: 12
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: { display: false }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    grid: { color: 'rgba(15, 23, 42, 0.08)' }
                },
                x: {
                    grid: { display: false }
                }
            }
        }
    });
}

function sair() {
    Swal.fire({
        title: 'Sair do sistema?',
        icon: 'question',
        showCancelButton: true,
        confirmButtonColor: '#e74c3c',
        cancelButtonColor: '#95a5a6',
        confirmButtonText: 'Sair',
        cancelButtonText: 'Cancelar'
    }).then((result) => {
        if (result.isConfirmed) {
            localStorage.clear();
            window.location.href = 'login.html';
        }
    });
}
