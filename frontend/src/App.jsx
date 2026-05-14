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
    <div className="min-h-screen bg-gray-900 text-white flex flex-col items-center py-12 px-4">
      <h1 className="text-4xl font-bold mb-8">ProjectOne Clima</h1>

      <div className="flex gap-2 mb-6">
        <input
          type="text"
          placeholder="Digite uma cidade"
          value={cidade}
          onChange={(e) => setCidade(e.target.value)}
          className="px-4 py-2 rounded bg-gray-800 border border-gray-600 focus:outline-none focus:border-blue-500"
        />
        <button 
          onClick={() => buscarClima(cidade)}
          className="px-4 py-2 bg-blue-600 rounded hover:bg-blue-700 transition"
        >
          Buscar
        </button>
      </div>

      {carregando && <p className="text-gray-400">Carregando...</p>}
      {erro && <p className="text-red-400">Erro: {erro}</p>}

      {clima && (
        <div className="bg-gray-800 rounded-xl p-6 mb-8 w-full max-w-sm text-center">
          <h2 className="text-2xl font-semibold mb-4">{clima.cidade}</h2>
          <p className="text-5xl font-bold mb-2">{clima.temperatura}°C</p>
          <p className="text-gray-400 capitalize mb-4">{clima.descricao}</p>
          <div className="grid grid-cols-3 gap-4 text-sm text-gray-300 mb-6">
            <div>
              <p className="text-white font-medium">{clima.sensacaoTermica}°C</p>
              <p>Sensação</p>
            </div>
            <div>
              <p className="text-white font-medium">{clima.humidade}%</p>
              <p>Humidade</p>
            </div>
            <div>
              <p className="text-white font-medium">{clima.velocidadeVento} m/s</p>
              <p>Vento</p>
            </div>
          </div>
          <button 
            onClick={salvarCidade}
            className="w-full py-2 bg-green-600 rounded hover:bg-green-700 transition"
          >
            Salvar cidade
          </button> 
        </div>
      )}

      {cidadesSalvas.length > 0 && (
        <div className="w-full max-w-sm">
          <h2 className="text-xl font-semibold mb-3">Cidades salvas</h2>
          <div className="flex flex-col gap-2">
            {cidadesSalvas.map((c) => (
              <div key={c.id} className="flex items-center justify-between bg-gray-800 px-4 py-3 rounded-lg">
                <button 
                  onClick={() => buscarClima(c.name)}
                  className="text-blue-400 hover:text-blue-300 transition"
                >
                  {c.name}
                </button>
                <button 
                  onClick={() => removerCidade(c.id)}
                  className="text-red-400 hover:text-red-300 text-sm transition"
                >
                  Remover
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export default App
