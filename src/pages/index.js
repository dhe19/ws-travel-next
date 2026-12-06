import Head from 'next/head'
import { useEffect, useState } from 'react'
import Plano from '../cauce/Plano'
import { ciudades } from '../cauce/rutas'
import { cuaderno } from '../cauce/cuaderno'
import { basePlan, horas, intereses, ritmos, momentos, planValido, tiempo, jornadas, itinerario } from '../cauce/plan'
import s from '../cauce/Cauce.module.css'

const prefijo = process.env.NEXT_PUBLIC_BASE_PATH || ''
const foto = id => prefijo + '/cauce/' + id + '.jpg'
const destinos = Object.keys(ciudades)
const archivo = 'cauce:bitacora:v1'

function Selector({ titulo, opciones, valor, cambio, nombre = String }) {
  return <fieldset><legend>{titulo}</legend><div>{opciones.map(opcion =>
    <button type="button" key={opcion} aria-pressed={valor === opcion} onClick={() => cambio(opcion)}>{nombre(opcion)}</button>
  )}</div></fieldset>
}

export default function Cauce() {
  const [plan, setPlan] = useState(basePlan)
  const [activo, setActivo] = useState(0)
  const [pin, setPin] = useState(0)
  const [guardados, setGuardados] = useState([])
  const [listo, setListo] = useState(false)
  const [aviso, setAviso] = useState('')
  const [nota, setNota] = useState('mirada')
  const ciudad = ciudades[plan.ciudad]
  const ficha = cuaderno[plan.ciudad]
  const dias = jornadas(plan)
  const dia = dias[activo]
  useEffect(() => {
    try {
      const data = JSON.parse(localStorage.getItem(archivo) || '[]')
      if (Array.isArray(data)) setGuardados(data.filter(x => x && typeof x.clave === 'string' && planValido(x.plan)))
    } catch { /* Las funciones del taller también funcionan sin almacenamiento. */ }
    setListo(true)
  }, [])

  function ajustar(campos) {
    setPlan(anterior => ({ ...anterior, ...campos }))
    setAviso('')
  }
  function elegirDia(i) { setActivo(i); setPin(0) }
  function elegirCiudad(id) {
    ajustar({ ciudad: id, orden: [0, 1, 2], cambios: {} })
    elegirDia(0); setNota('mirada')
  }
  function cambiarBarrio(posicion, nuevo) {
    const orden = [...plan.orden]
    const anterior = orden.indexOf(nuevo)
    ;[orden[anterior], orden[posicion]] = [orden[posicion], orden[anterior]]
    ajustar({ orden }); elegirDia(posicion)
  }
  function cambiarParada(i) {
    const jornada = dias[i]
    ajustar({ cambios: { ...plan.cambios, [jornada.indice]: jornada.interes === 'Cultura' ? 'Sabores' : 'Cultura' } })
    setActivo(i); setPin(1)
  }
  function persistir(lista, mensaje) {
    try {
      localStorage.setItem(archivo, JSON.stringify(lista))
      setGuardados(lista); setAviso(mensaje)
    } catch { setAviso('Este navegador no pudo guardar la bitácora. Puedes descargar el itinerario en texto.') }
  }
  function guardar() {
    if (guardados.some(item => JSON.stringify(item.plan) === JSON.stringify(plan))) {
      setAviso('Esta versión del itinerario ya está en tu bitácora.'); return
    }
    persistir([{ clave: crypto.randomUUID(), plan }, ...guardados], 'Itinerario guardado en tu bitácora.')
  }
  function recuperar(item) {
    setPlan(item.plan); elegirDia(0); setNota('mirada'); setAviso('Itinerario recuperado.')
  }
  function descargar() {
    const text = itinerario(plan, dias)
    const url = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }))
    const a = document.createElement('a')
    a.href = url; a.download = 'cauce-' + plan.ciudad + '-' + plan.duracion + 'd.txt'
    document.body.appendChild(a); a.click(); a.remove()
    window.setTimeout(() => URL.revokeObjectURL(url), 1500)
  }

  return <div className={s.site} id="inicio">
    <Head>
      <title>Cauce · Taller de itinerarios urbanos de México</title>
      <meta name="description" content="Diseña una ruta a pie por Oaxaca, Mérida, Puebla o Guanajuato. Elige barrios, intercambia paradas y guarda tu cuaderno de viaje." />
      <meta name="theme-color" content="#1e384e" /><meta property="og:title" content="Cauce · Taller de itinerarios urbanos" />
      <meta property="og:description" content="Cuatro ciudades mexicanas para recorrer a tu paso. Planea tus jornadas y llévate tu bitácora." />
      <meta property="og:image" content={foto('oaxaca')} /><link rel="icon" href={prefijo + '/cauce/icono.svg'} />
      <style>{'@font-face{font-family:Geist;src:url("' + prefijo + '/cauce/geist-latin.woff2") format("woff2");font-weight:100 900;font-display:swap}'}</style>
    </Head>
    <a className={s.skip} href="#taller">Saltar al taller</a>
    <div className={s.splash} aria-hidden="true"><span className={s.fold} />Cauce</div>
    <header className={s.header}>
      <a className={s.brand} href="#inicio" aria-label="Cauce, inicio"><span className={s.fold} />Cauce</a>
      <nav aria-label="Secciones"><a href="#destinos">Destinos</a><a href="#taller">Taller</a><a href="#bitacora">Bitácora</a></nav>
    </header>
    <main>
      <section className={s.hero}>
        <div className={s.heroCopy}>
          <p className={s.heroMeta}>Taller de itinerarios urbanos</p>
          <h1>La ciudad,<br /><em>a tu paso.</em></h1>
          <p>Un mercado, una esquina, la sombra de un portal. Arma tu propio recorrido a pie por cuatro ciudades de México.</p>
          <a className={s.action} href="#taller">Armar mi itinerario</a>
          <a className={s.explorar} href="#destinos">Explorar destinos</a>
        </div>
        <figure className={s.postcard}>
          <div className={s.film}><span>Archivo de ciudad</span><span>{ciudad.clave} · MX</span></div>
          <img src={foto(plan.ciudad)} alt={ciudad.foto} width="1200" height="730" fetchPriority="high" />
          <figcaption><strong>{ciudad.nombre}</strong><span>{ficha.tema}</span></figcaption>
        </figure>
      </section>
      <section className={s.destinos} aria-labelledby="destinos">
        <div className={s.seccionTit}><div><p className={s.label}>Colección de guías</p><h2 id="destinos">Elige una ciudad.</h2></div><p>Doce jornadas entre plazas, mercados y barrios. Abre una guía para llevar sus calles a la mesa de trabajo.</p></div>
        <div className={s.destGrid}>{destinos.map(id => <article key={id}>
          <a href="#taller" onClick={() => elegirCiudad(id)} aria-label={'Planear un viaje a ' + ciudades[id].nombre}>
            <div className={s.miniatura}><img loading="lazy" src={foto(id)} alt={ciudades[id].foto} width="600" height="440" /><span>{ciudades[id].clave}</span></div>
            <h3>{ciudades[id].nombre}</h3><p>{cuaderno[id].tema}</p>
          </a>
        </article>)}</div>
      </section>
      <section className={s.workshop} aria-labelledby="taller">
        <div className={s.workHeading}><p className={s.label}>Mesa de trabajo</p><h2 id="taller">Tu itinerario.</h2></div>
        <div className={s.controls}>
          <label className={s.field}><span>Ciudad</span><select aria-label="Ciudad" value={plan.ciudad} onChange={e => elegirCiudad(e.target.value)}>{destinos.map(id => <option key={id} value={id}>{ciudades[id].nombreLargo}</option>)}</select></label>
          <Selector titulo="Duración" opciones={[1,2,3]} valor={plan.duracion} cambio={n => { ajustar({duracion:n}); if (activo >= n) elegirDia(n - 1) }} nombre={n => n + (n === 1 ? ' día' : ' días')} />
          <Selector titulo="Interés principal" opciones={intereses} valor={plan.interes} cambio={interes => { ajustar({interes, cambios:{}}); setPin(0) }} />
          <label className={s.field}><span>Hora de salida</span><select aria-label="Hora de salida" value={plan.salida} onChange={e => ajustar({salida:e.target.value})}>{horas.map(h => <option key={h}>{h}</option>)}</select></label>
          <Selector titulo="Ritmo de visita" opciones={ritmos} valor={plan.ritmo} cambio={ritmo => ajustar({ritmo})} />
          <div className={s.totalTiempo}><span>Tiempo previsto en ruta</span><strong>{tiempo(dias.reduce((total, d) => total + d.total, 0))}</strong></div>
        </div>
        <div className={s.planGrid}>
          <aside className={s.rail}>
            <div id="plano" className={s.mapSheet}>
              <div className={s.sheetHead}><span>Plano de ruta</span><strong>{ciudad.clave} / 0{activo + 1}</strong></div>
              <Plano ciudad={plan.ciudad} paradas={dia.puntos} barrio={dia.barrio} activa={pin} onSelect={setPin} />
              <div className={s.pinCaption} aria-live="polite"><span>{dia.horas[pin]} · {momentos[pin]}</span><strong>{dia.puntos[pin].nombre}</strong></div>
              <div className={s.sheetFoot}><span>{ciudad.nombre} · {dia.barrio}</span><div className={s.dayPicker} role="group" aria-label="Día en el plano">{dias.map((d, i) => <button key={d.barrio} aria-pressed={activo === i} aria-label={'Ver día ' + (i+1) + ' en el plano'} onClick={() => elegirDia(i)}>{i+1}</button>)}</div></div>
            </div>
            <p className={s.notaMapa}>Los tiempos suman la caminata aproximada y las pausas del ritmo elegido. Consulta los horarios de cada recinto antes de salir.</p>
          </aside>
          <div className={s.days}>{dias.map((d,i) => <article className={s.day} key={d.indice}>
            <div className={s.dayHead}><span>Día 0{i+1}</span><h3>{d.barrio}</h3></div>
            <div className={s.resumenDia}>{plan.salida}–{d.fin} · {d.aPie} min a pie · {d.interes}</div>
            <label className={s.barrio}>Barrio del día {i+1}<select aria-label={'Barrio del día ' + (i+1)} value={d.indice} onChange={e => cambiarBarrio(i, Number(e.target.value))}>{ciudad.dias.map((opt,k)=><option value={k} key={opt.barrio}>{opt.barrio}</option>)}</select></label>
            <ol>{d.puntos.map((p,j) => <li key={p.nombre}><div><span className={s.time}>{d.horas[j]} · {momentos[j]}</span><strong>{p.nombre}</strong><p>{p.texto}</p>{j === 1 && <button className={s.swap} onClick={() => cambiarParada(i)} aria-label={'Cambiar parada del día ' + (i+1)}>Cambiar parada</button>}</div></li>)}</ol>
            <a className={s.mapLink} href="#plano" onClick={() => elegirDia(i)}>Ver día {i+1} en el plano</a>
          </article>)}</div>
        </div>
        <div className={s.download}><div><p className={s.label}>Cuaderno personal</p><strong>{ciudad.nombre} · {plan.duracion} {plan.duracion === 1 ? 'día' : 'días'} · {dias.length * 3} paradas</strong></div>
          <div className={s.acciones}><button disabled={!listo} onClick={guardar}>Guardar en bitácora</button><button onClick={descargar}>Descargar plan (.txt)</button></div>
        </div>
        {aviso && <p className={s.aviso} role="status">{aviso} <a href="#bitacora">Ver bitácora</a></p>}
      </section>
      <section className={s.campo} aria-labelledby="cuaderno">
        <div className={s.fotoCampo}><img src={foto(plan.ciudad)} alt={ciudad.foto} loading="lazy" width="800" height="560" /></div>
        <div><p className={s.label}>Apuntes de campo · {ciudad.clave}</p><h2 id="cuaderno">Caminar por<br /><em>{ciudad.nombre}.</em></h2><p>{ciudad.nota}</p>
          <div className={s.pestanias} role="group" aria-label="Apunte de campo">{Object.entries({mirada:'Qué mirar',pausa:'La pausa',detalle:'En la calle'}).map(([k,texto]) => <button key={k} aria-pressed={k===nota} onClick={() => setNota(k)}>{texto}</button>)}</div><p className={s.apunte} aria-live="polite">{ficha[nota]}</p>
        </div>
      </section>
      <section className={s.bitacora} aria-labelledby="bitacora"><div className={s.seccionTit}><div><p className={s.label}>Planes en este dispositivo</p><h2 id="bitacora">Tu bitácora.</h2></div><p>Guarda distintas versiones de tu viaje y recupera cualquiera para seguir editando sus jornadas.</p></div>
        {guardados.length ? <ul>{guardados.map(item => <li key={item.clave}><div><strong>{ciudades[item.plan.ciudad].nombre} · {item.plan.duracion} {item.plan.duracion === 1 ? 'día' : 'días'}</strong><span>{item.plan.interes} · {item.plan.ritmo} · Salida {item.plan.salida}</span><small>{jornadas(item.plan).map(d => d.puntos[1].nombre).join(' / ')}</small></div><div><a href="#taller" onClick={() => recuperar(item)}>Abrir plan</a><button aria-label={'Quitar plan de ' + ciudades[item.plan.ciudad].nombre} onClick={() => persistir(guardados.filter(x => x.clave !== item.clave), 'Plan retirado de la bitácora.')}>Quitar</button></div></li>)}</ul>
        : <p className={s.vacia}>Aquí aparecerán los itinerarios que guardes. <a href="#taller">Ir al taller</a></p>}
      </section>
    </main>
    <footer className={s.footer}><div><a className={s.brand} href="#inicio"><span className={s.fold}/>Cauce</a><a href="#inicio">Volver al inicio</a></div>
      <details><summary>Créditos de fotografía</summary><p>Reproducciones de Wikimedia Commons, recortadas según el formato de pantalla.</p><ul>{destinos.map(id => {const c=ciudades[id];return <li key={id}><a href={c.fuente}>{c.nombre}</a> · {c.autor} · <a href={c.urlLicencia}>{c.licencia}</a></li>})}</ul></details>
    </footer>
  </div>
}
