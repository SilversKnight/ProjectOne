import { useState } from 'react'
import './App.css'

function App() {
  const [cidade, setCidade] = useState('')
  const [clima, setClima] = useState(null)
  const [erro, setErro] = useState(null)
  const [carregando, setCarregando] = useState(false)

  async function buscarClima(){
    setErro(null)
    setCarregando(true)

    console.log(`/api/clima?cidade${cidade}`)

    try {
      const resposta = await fetch(`/api/clima?cidade=${cidade}`)

      if (!resposta.ok) {
        throw new Error('Cidade não encontrada')
      }
      
      const dados = await resposta.json()
      setClima(dados)
    } catch (e) {
      setErro(e.message)
      setClima(null)
    } finally {
      setCarregando(false)
    }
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
        <button onClick={buscarClima}>Buscar</button>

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
          </div>
        )}
    </div>
  )
}

export default App
