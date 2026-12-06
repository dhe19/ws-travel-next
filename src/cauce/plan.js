import { ciudades, paradas } from './rutas'
import { cuaderno } from './cuaderno'

export const horas = ['08:00', '10:00', '14:00', '16:00']
export const intereses = ['Cultura', 'Sabores']
export const ritmos = ['Ágil', 'Sin prisa']
export const momentos = ['Salida', 'En el camino', 'Llegada']
export const basePlan = {
  ciudad: 'oaxaca', duracion: 2, interes: 'Cultura', ritmo: 'Sin prisa',
  salida: '10:00', orden: [0, 1, 2], cambios: {},
}

export function planValido(p) {
  return !!p && Object.hasOwn(ciudades, p.ciudad) && [1, 2, 3].includes(p.duracion)
    && intereses.includes(p.interes) && ritmos.includes(p.ritmo) && horas.includes(p.salida)
    && Array.isArray(p.orden) && p.orden.length === 3 && [0, 1, 2].every(i => p.orden.includes(i))
    && p.cambios && typeof p.cambios === 'object' && !Array.isArray(p.cambios)
    && Object.entries(p.cambios).every(([k, v]) => ['0', '1', '2'].includes(k) && intereses.includes(v))
}

const reloj = minutos => Math.floor(minutos / 60).toString().padStart(2, '0') + ':' + (minutos % 60).toString().padStart(2, '0')
export const tiempo = minutos => minutos < 60 ? minutos + ' min' : Math.floor(minutos / 60) + ' h' + (minutos % 60 ? ' ' + (minutos % 60) + ' min' : '')

export function jornadas(plan) {
  const ciudad = ciudades[plan.ciudad]
  return plan.orden.slice(0, plan.duracion).map(indice => {
    const dia = ciudad.dias[indice]
    const interes = plan.cambios[indice] || plan.interes
    const puntos = paradas(dia, interes)
    const aPie = cuaderno[plan.ciudad].caminatas[indice]
    const pausas = plan.ritmo === 'Ágil' ? [15, 30, 15] : [25, 60, 30]
    const total = aPie + pausas.reduce((a, b) => a + b, 0)
    let minuto = Number(plan.salida.slice(0, 2)) * 60
    const horasParadas = pausas.map((pausa, i) => {
      const hora = reloj(minuto)
      minuto += pausa + (i === 0 ? Math.floor(aPie / 2) : i === 1 ? Math.ceil(aPie / 2) : 0)
      return hora
    })
    return { ...dia, indice, interes, puntos, aPie, total, horas: horasParadas, fin: reloj(minuto) }
  })
}

export function itinerario(plan, dias) {
  const lineas = ['CAUCE · Cuaderno de ruta', ciudades[plan.ciudad].nombreLargo,
    plan.duracion + (plan.duracion === 1 ? ' día' : ' días') + ' · Ritmo ' + plan.ritmo.toLowerCase(), '']
  dias.forEach((dia, i) => {
    lineas.push('DÍA ' + (i + 1) + ' · ' + dia.barrio, plan.salida + '–' + dia.fin + ' · ' + tiempo(dia.total) + ' previstos')
    dia.puntos.forEach((p, j) => lineas.push(dia.horas[j] + ' · ' + p.nombre, p.texto))
    lineas.push('')
  })
  lineas.push('Los tiempos combinan caminata aproximada y pausas de visita. Comprueba los horarios de cada recinto antes de salir.')
  return lineas.join('\n')
}
