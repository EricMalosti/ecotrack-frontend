document.addEventListener("DOMContentLoaded", function() {
    carregarUsuarios();
    carregarMateriais();
    carregarEcopontos();

   const formulario = document.getElementById('formReciclagem');
    if (formulario) {
        formulario.addEventListener('submit', function(evento) {
            evento.preventDefault(); 
            const botao = formulario.querySelector('button');
            const textoOriginal = botao.innerText;
            const token = localStorage.getItem('usuarioToken');
            if (!token) {
                Swal.fire({
                    icon: 'error',
                    title: 'Acesso Negado',
                    text: 'Você precisa estar logado para registrar uma reciclagem!',
                    confirmButtonColor: '#e74c3c'
                });
                return;
            }
            botao.disabled = true;
            botao.innerHTML = '<span class="spinner"></span> Registrando...';
            const idDoUsuario = document.getElementById('usuarioId').value;
            const idDoMaterial = document.getElementById('materialId').value;
            const idDoEcoponto = document.getElementById('selectEcoponto').value;
            let pesoDigitado = document.getElementById('pesoKg').value;
              pesoDigitado = pesoDigitado.replace(',', '.');
            const dadosTransacao = {
                usuario: { id: idDoUsuario },
                material: { id: idDoMaterial },
                pontoColeta: { id: idDoEcoponto },
                pesoKg: parseFloat(pesoDigitado)
            };
            fetch('https://ecotrack-d9b4.onrender.com/api/transacoes', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': 'Bearer ' + token
                },
                body: JSON.stringify(dadosTransacao)
            })
            .then(resposta => {
                botao.disabled = false;
                botao.innerText = textoOriginal;

                if (resposta.status === 201 || resposta.status === 200) {
                        Swal.fire({
                        title: 'Sucesso!',
                        text: 'Reciclagem registrada! Os pontos foram gerados.',
                        icon: 'success',
                        timer: 3000,
                        showConfirmButton: false,
                        position: 'top-end',
                        toast: true
                    });
                    formulario.reset();
                } else {
                    Swal.fire({
                        icon: 'warning',
                        title: 'Atenção',
                        text: 'Verifique se todos os campos foram selecionados corretamente.',
                        confirmButtonColor: '#f1c40f'
                    });
                }
            })
            .catch(erro => {
                botao.disabled = false;
                botao.innerText = textoOriginal;
                console.error("Erro:", erro);
                Swal.fire({
                    icon: 'error',
                    title: 'Erro no Servidor',
                    text: 'Não foi possível conectar ao sistema.',
                    confirmButtonColor: '#e74c3c'
                });
            });
        });
    }
});
function carregarUsuarios() {
    const token = localStorage.getItem('usuarioToken');
    fetch('https://ecotrack-d9b4.onrender.com/api/usuarios', {
        headers: { 'Authorization': 'Bearer ' + token }
    })
    .then(res => res.json())
    .then(lista => {
        const select = document.getElementById('usuarioId');
        select.innerHTML = '<option value="">Selecione o Cidadão</option>';
        lista.forEach(u => {
            select.innerHTML += `<option value="${u.id}">${u.nome} (ID: ${u.id})</option>`;
        });
    }).catch(e => console.log("Erro ao carregar usuários"));
}
function carregarMateriais() {
    const token = localStorage.getItem('usuarioToken');
    fetch('https://ecotrack-d9b4.onrender.com/api/materiais', {
        headers: { 'Authorization': 'Bearer ' + token }
    })
    .then(res => res.json())
    .then(lista => {
        const select = document.getElementById('materialId');
        select.innerHTML = '<option value="">Selecione o Material</option>';
        lista.forEach(m => {
            select.innerHTML += `<option value="${m.id}">${m.nome} (${m.pontosPorKg} pts/kg)</option>`;
        });
    }).catch(e => console.log("Erro ao carregar materiais"));
}
function carregarEcopontos() {
    const token = localStorage.getItem('usuarioToken');
    fetch('https://ecotrack-d9b4.onrender.com/api/pontos-coleta', {
        headers: { 'Authorization': 'Bearer ' + token }
    })
    .then(res => res.json())
    .then(lista => {
        const select = document.getElementById('selectEcoponto');
        select.innerHTML = '<option value="">Selecione o Ecoponto</option>';
        lista.forEach(eco => {
            select.innerHTML += `<option value="${eco.id}">${eco.nomeLocal}</option>`;
        });
    }).catch(e => console.log("Erro ao carregar ecopontos"));
}