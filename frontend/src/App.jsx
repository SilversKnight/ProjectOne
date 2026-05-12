import { useState, useEffect } from 'react'
import './App.css'

function App() {
  const [cidade, setCidade] = useState('')
  const [clima, setClima] = useState(null)
  const [erro, setErro] = useState(null)
  const [carregando, setCarregando] = useState(false)
  const [cidadesSalvas, setCidadesSalvas] = useState([])

  useEffect(() => {
    carregarCidades()
  }, [])

  async function carregarCidades() {
    const resposta = await fetch('/api/cidades')
    const dados = await resposta.json()
    setCidadesSalvas(dados)
  }

  async function buscarClima(nomeCidade) {
    setErro(null)
    setCarregando(true)

    try {
      const resposta = await fetch(`/api/clima?cidade=${nomeCidade}`)

      if (!resposta.ok) {
        throw new Error('Cidade não encontrada')
      }
      
      const dados = await resposta.json()
      setClima(dados)
      setCidade(nomeCidade)
    } catch (e) {
      setErro(e.message)
      setClima(null)
    } finally {
      setCarregando(false)
    }
  }

  async function salvarCidade() {
    await fetch('/api/cidades', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: cidade })
    })
    carregarCidades()
  }

  async function removerCidade(id) {
    await fetch(`/api/cidades/${id}`, { method: 'DELETE' })
    carregarCidades()
  }

  return (
    <div>
      <h1>ProjectOne Clima</h1>

      <input
        type="text"
        placeholder="Digite uma cidade"
        value={cidade}
        onChange={(e) => setCidade(e.target.value)}
        />
        <button onClick={() => buscarClima(cidade)}>Buscar</button>

        {carregando && <p>Carregando...</p>}
        {erro && <p>Erro: {erro}</p>}

        {clima && (
          <div>
            <h2>{clima.cidade}</h2>
            <p>Temperatura: {clima.temperatura}°C</p>
            <p>Sensação Termica: {clima.sensacaoTermica}</p>
            <p>Humidade: {clima.humidade}</p>
            <p>Descrição: {clima.descricao}</p>
            <p>Velocidade do vento: {clima.velocidadeVento}</p>
            <button onClick={salvarCidade}>Salvar cidade</button> 
          </div>
        )}

        {cidadesSalvas.length > 0 && (
          <div>
            <h2>Cidades salvas</h2>
            {cidadesSalvas.map((c) => (
              <div key={c.id}>
                <button onClick={() => buscarClima(c.name)}>{c.name}</button>
                <button onClick={() => removerCidade(c.id)}>Remover</button>
              </div>
            ))}
          </div>
        )}
    </div>
  )
}

export default App
