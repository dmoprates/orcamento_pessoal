/* ===================================================================
   Orçamento pessoal — lógica de dados
   Inalterado em relação à versão original: mesma modelagem (Despesa,
   Bd) e mesma persistência em localStorage. Only a UI (o modal
   Bootstrap) foi trocada por um <dialog> nativo.
=================================================================== */

const CATEGORIAS = {
  '1': 'Alimentação',
  '2': 'Educação',
  '3': 'Lazer',
  '4': 'Saúde',
  '5': 'Transporte',
}

class Despesa {
	constructor(ano, mes, dia, tipo, descricao, valor) {
		this.ano = ano
		this.mes = mes
		this.dia = dia
		this.tipo = tipo
		this.descricao = descricao
		this.valor = valor
	}

	validarDados() {
		for(let i in this) {
			if(this[i] == undefined || this[i] == '' || this[i] == null) {
				return false
			}
		}
		return true
	}
}

class Bd {

	constructor() {
		let id = localStorage.getItem('id')

		if(id === null) {
			localStorage.setItem('id', 0)
		}
	}

	getProximoId() {
		let proximoId = localStorage.getItem('id')
		return parseInt(proximoId) + 1
	}

	gravar(d) {
		let id = this.getProximoId()

		localStorage.setItem(id, JSON.stringify(d))

		localStorage.setItem('id', id)
	}

	recuperarTodosRegistros() {

		let despesas = Array()
		let id = localStorage.getItem('id')

		for(let i = 1; i <= id; i++) {
			let despesa = JSON.parse(localStorage.getItem(i))

			if(despesa === null) {
				continue
			}
			despesa.id = i
			despesas.push(despesa)
		}

		return despesas
	}

	pesquisar(despesa){

		let despesasFiltradas = Array()
		despesasFiltradas = this.recuperarTodosRegistros()

		if(despesa.ano != ''){
			despesasFiltradas = despesasFiltradas.filter(d => d.ano == despesa.ano)
		}

		if(despesa.mes != ''){
			despesasFiltradas = despesasFiltradas.filter(d => d.mes == despesa.mes)
		}

		if(despesa.dia != ''){
			despesasFiltradas = despesasFiltradas.filter(d => d.dia == despesa.dia)
		}

		if(despesa.tipo != ''){
			despesasFiltradas = despesasFiltradas.filter(d => d.tipo == despesa.tipo)
		}

		if(despesa.descricao != ''){
			despesasFiltradas = despesasFiltradas.filter(d => d.descricao == despesa.descricao)
		}

		if(despesa.valor != ''){
			despesasFiltradas = despesasFiltradas.filter(d => d.valor == despesa.valor)
		}

		return despesasFiltradas
	}

	remover(id){
		localStorage.removeItem(id)
	}
}

let bd = new Bd()

/* ---------- Formatação ---------- */

function formatarValor(valor) {
	let numero = parseFloat(String(valor).replace(',', '.'))
	if(isNaN(numero)) return valor
	return numero.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}

/* ---------- Cadastro ---------- */

function cadastrarDespesa() {

	let ano = document.getElementById('ano')
	let mes = document.getElementById('mes')
	let dia = document.getElementById('dia')
	let tipo = document.getElementById('tipo')
	let descricao = document.getElementById('descricao')
	let valor = document.getElementById('valor')

	let despesa = new Despesa(
		ano.value,
		mes.value,
		dia.value,
		tipo.value,
		descricao.value,
		valor.value
	)

	let dialogo = document.getElementById('dialogo-resultado')
	let selo = document.getElementById('carimbo-selo')
	let texto = document.getElementById('carimbo-texto')

	// reinicia a animação do carimbo a cada abertura
	selo.style.animation = 'none'
	void selo.offsetWidth
	selo.style.animation = ''

	if(despesa.validarDados()) {
		bd.gravar(despesa)

		selo.textContent = 'Registrado'
		selo.className = 'carimbo'
		texto.textContent = 'Despesa lançada no livro-caixa com sucesso.'

		dialogo.showModal()

		ano.value = ''
		mes.value = ''
		dia.value = ''
		tipo.value = ''
		descricao.value = ''
		valor.value = ''

	} else {

		selo.textContent = 'Recusado'
		selo.className = 'carimbo erro'
		texto.textContent = 'Preencha todos os campos antes de lançar a despesa.'

		dialogo.showModal()
	}
}

/* ---------- Listagem / consulta ---------- */

function calcularTotal(despesas) {
	return despesas.reduce((soma, d) => {
		let numero = parseFloat(String(d.valor).replace(',', '.'))
		return soma + (isNaN(numero) ? 0 : numero)
	}, 0)
}

function carregaListaDespesas(despesas = Array(), filtro = false) {

    if(despesas.length == 0 && filtro == false){
		despesas = bd.recuperarTodosRegistros()
	}

	let listaDespesas = document.getElementById("listaDespesas")
    listaDespesas.innerHTML = ''

	if(despesas.length === 0) {
		let linhaVazia = listaDespesas.insertRow()
		let celula = linhaVazia.insertCell(0)
		celula.colSpan = 5
		celula.className = 'vazio'
		celula.textContent = 'Nenhum lançamento encontrado.'
	}

	despesas.forEach(function(d){

		var linha = listaDespesas.insertRow()

		let celulaData = linha.insertCell(0)
		celulaData.className = 'col-data'
		celulaData.textContent = `${String(d.dia).padStart(2,'0')}/${String(d.mes).padStart(2,'0')}/${d.ano}`

		let celulaTipo = linha.insertCell(1)
		let tag = document.createElement('span')
		tag.className = 'tag-tipo'
		tag.textContent = CATEGORIAS[d.tipo] || d.tipo
		celulaTipo.appendChild(tag)

		linha.insertCell(2).textContent = d.descricao

		let celulaValor = linha.insertCell(3)
		celulaValor.className = 'col-valor'
		celulaValor.textContent = formatarValor(d.valor)

		let celulaAcao = linha.insertCell(4)
		let btn = document.createElement('button')
		btn.className = 'btn-remover'
		btn.setAttribute('aria-label', `Remover lançamento de ${d.descricao}`)
		btn.innerHTML = '&times;'
		btn.id = `id_despesa_${d.id}`
		btn.onclick = function(){
			let id = this.id.replace('id_despesa_','')
			if(confirm('Remover este lançamento do livro-caixa?')) {
				bd.remover(id)
				window.location.reload()
			}
		}
		celulaAcao.appendChild(btn)
	})

	let totalEl = document.getElementById('totalGeral')
	if(totalEl) {
		totalEl.textContent = formatarValor(calcularTotal(despesas))
	}
 }


 function pesquisarDespesa(){

	let ano  = document.getElementById("ano").value
	let mes = document.getElementById("mes").value
	let dia = document.getElementById("dia").value
	let tipo = document.getElementById("tipo").value
	let descricao = document.getElementById("descricao").value
	let valor = document.getElementById("valor").value

	let despesa = new Despesa(ano, mes, dia, tipo, descricao, valor)

	let despesas = bd.pesquisar(despesa)

	carregaListaDespesas(despesas, true)
 }
