"use client"
import { createClient } from '@supabase/supabase-js'
import { useEffect, useState } from 'react'

const URL = 'https://xatbjnommohqacdyajln.supabase.co'
const KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InhhdGJqbm9tbW9ocWFjZHlhamxuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzE1MzkwMjUsImV4cCI6MjA4NzExNTAyNX0.7BBDyNFQBTK1mqvV5I7vZ3QdP2b5-hxzrsW4QB7qcz4'
const supabase = createClient(URL, KEY)

export default function Home() {
  const [questoesSimulado, setQuestoesSimulado] = useState<any[]>([])
  const [respostas, setRespostas] = useState<{[key: number]: string}>({})
  const [pontos, setPontos] = useState(0)
  const [paginaAtual, setPaginaAtual] = useState(1)
  const [carregando, setCarregando] = useState(true)
  const [finalizado, setFinalizado] = useState(false)

  const questoesPorPagina = 3

  async function montarSimulado() {
    setCarregando(true)
    setFinalizado(false)
    setRespostas({})
    setPontos(0)
    setPaginaAtual(1)
    
    // Mantendo a ordem por ID para o texto de apoio não se perder
    const { data } = await supabase.from('questoes').select('*').order('id', { ascending: true })
    
    if (data) {
      const port = data.filter(q => q.materia?.toLowerCase().includes('português'))
      const esp = data.filter(q => q.materia?.toLowerCase().includes('específicos'))
      // Ordem fixa: Português primeiro, depois Específicos
      setQuestoesSimulado([...port, ...esp])
    }
    setCarregando(false)
  }

  useEffect(() => {
    montarSimulado()
  }, [])

  const conferir = (q: any, letra: string) => {
    if (respostas[q.id]) return 
    const gabarito = String(q.alternativa_correta || "").toLowerCase().trim()
    if (gabarito.includes(letra)) setPontos(prev => prev + 1)
    setRespostas(prev => ({ ...prev, [q.id]: letra }))
  }

  const totalPaginas = Math.ceil(questoesSimulado.length / questoesPorPagina)
  const inicio = (paginaAtual - 1) * questoesPorPagina
  const questoesDaPagina = questoesSimulado.slice(inicio, inicio + questoesPorPagina)

  if (carregando) return <div style={{textAlign:'center', marginTop:'50px'}}>Organizando questões...</div>

  if (finalizado) {
    const percentual = (pontos / questoesSimulado.length) * 100
    let mensagem = "Precisa estudar mais um pouco! 📚"
    if (percentual >= 70) mensagem = "Excelente desempenho! Você está no caminho certo! 🚀"
    else if (percentual >= 50) mensagem = "Bom trabalho! Continue praticando. 👍"

    return (
      <main style={{ padding: '40px 20px', maxWidth: '600px', margin: '0 auto', textAlign: 'center', fontFamily: 'sans-serif' }}>
        <div style={{ background: '#fff', padding: '40px', borderRadius: '20px', boxShadow: '0 10px 25px rgba(0,0,0,0.1)' }}>
          <h1 style={{ fontSize: '48px', margin: '0' }}>{pontos} / {questoesSimulado.length}</h1>
          <p style={{ fontSize: '20px', color: '#64748b', marginBottom: '20px' }}>Pontuação Final</p>
          <h2 style={{ color: '#1e40af' }}>{mensagem}</h2>
          <button onClick={montarSimulado} style={{ marginTop: '30px', padding: '15px 30px', fontSize: '18px', background: '#1e40af', color: 'white', border: 'none', borderRadius: '12px', cursor: 'pointer' }}>
            Reiniciar Simulado
          </button>
        </div>
      </main>
    )
  }

  return (
    <main style={{ padding: '20px', maxWidth: '800px', margin: '0 auto', fontFamily: 'sans-serif', backgroundColor: '#f8fafc', minHeight: '100vh' }}>
      
      <div style={{ position: 'sticky', top: '10px', zIndex: 10, background: '#1e40af', color: 'white', padding: '15px', borderRadius: '12px', textAlign: 'center', marginBottom: '20px' }}>
        <h1 style={{ margin: 0, fontSize: '20px' }}>GeoProva: Simulado Completo 🌍</h1>
        <div style={{ display: 'flex', justifyContent: 'space-around', marginTop: '10px', fontWeight: 'bold' }}>
          <span>Acertos: {pontos}</span>
          <span>Página: {paginaAtual} / {totalPaginas}</span>
        </div>
      </div>

      {questoesDaPagina.map((q) => {
        const escolha = respostas[q.id]
        const jaRespondido = !!escolha
        const gabarito = String(q.alternativa_correta || "").toLowerCase().trim()

        return (
          <div key={q.id} style={{ background: '#fff', padding: '25px', borderRadius: '15px', marginTop: '20px', border: '1px solid #e2e8f0', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
            <span style={{ fontSize: '11px', color: '#1e40af', textTransform: 'uppercase', fontWeight: 'bold', background: '#dbeafe', padding: '4px 8px', borderRadius: '4px' }}>{q.materia}</span>
            
            {q.texto_apoio && (
              <div style={{ background: '#f1f5f9', padding: '15px', borderRadius: '8px', marginTop: '15px', fontSize: '15px', fontStyle: 'italic', whiteSpace: 'pre-wrap', borderLeft: '4px solid #cbd5e1' }}>
                {q.texto_apoio}
              </div>
            )}

            <p style={{ fontSize: '18px', fontWeight: 'bold', marginTop: '15px', whiteSpace: 'pre-wrap' }}>{q.enunciado}</p>
            
            <div style={{ display: 'grid', gap: '8px', marginTop: '15px' }}>
              {['a', 'b', 'c', 'd', 'e'].map((letra) => {
                const textoOpcao = q[`alternativa_${letra}`]
                if (!textoOpcao) return null

                const correta = gabarito.includes(letra)
                const clicada = escolha === letra
                
                let cor = '#fff'
                if (jaRespondido) {
                  if (correta) cor = '#dcfce7'
                  else if (clicada) cor = '#fee2e2'
                }

                return (
                  <button key={letra} onClick={() => conferir(q, letra)} disabled={jaRespondido} style={{ padding: '12px', textAlign: 'left', borderRadius: '8px', backgroundColor: cor, border: '1px solid #cbd5e1', cursor: jaRespondido ? 'default' : 'pointer' }}>
                    <strong>{letra.toUpperCase()})</strong> {textoOpcao}
                  </button>
                )
              })}
            </div>

            {/* BLOCO DE COMENTÁRIO RECUPERADO */}
            {jaRespondido && q.comentario && (
              <div style={{ marginTop: '15px', padding: '12px', background: '#eff6ff', borderRadius: '8px', borderLeft: '4px solid #3b82f6', fontSize: '14px', whiteSpace: 'pre-wrap' }}>
                <strong>Comentário:</strong> {q.comentario}
              </div>
            )}
          </div>
        )
      })}

      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '30px', paddingBottom: '50px' }}>
        <button onClick={() => { setPaginaAtual(p => p - 1); window.scrollTo(0,0); }} disabled={paginaAtual === 1} style={{ padding: '12px 25px', borderRadius: '8px', cursor: 'pointer' }}> ⬅️ Anterior </button>

        {paginaAtual === totalPaginas ? (
          <button onClick={() => { setFinalizado(true); window.scrollTo(0,0); }} style={{ padding: '12px 25px', borderRadius: '8px', cursor: 'pointer', background: '#10b981', color: 'white', border: 'none', fontWeight: 'bold' }}> Ver Resultado Final 🏁 </button>
        ) : (
          <button onClick={() => { setPaginaAtual(p => p + 1); window.scrollTo(0,0); }} style={{ padding: '12px 25px', borderRadius: '8px', cursor: 'pointer', background: '#1e40af', color: 'white', border: 'none' }}> Próxima ➡️ </button>
        )}
      </div>
    </main>
  )
}