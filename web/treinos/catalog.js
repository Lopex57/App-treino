import { groups, gear } from './taxonomy.js'
export { groups, gear }

const rows = [
  ['incline','Supino inclinado com halteres',0,0,'incline','Apoie as costas no banco inclinado. Eleve os halteres e desça de forma controlada.'],
  ['bench','Supino reto com halteres',0,0,'bench','Com os pés apoiados, eleve os halteres sobre o peito e retorne ao lado do tronco.'],
  ['barbench','Supino reto com barra',0,1,'bench','Com as costas apoiadas, desça a barra em direção ao peito e empurre para cima.'],
  ['barincline','Supino inclinado com barra',0,1,'incline','Com o banco inclinado, aproxime a barra do alto do peito e estenda os braços.'],
  ['chestpress','Supino articulado',0,3,'push','Ajuste o assento para alinhar as manoplas ao peito. Empurre e retorne devagar.'],
  ['fly','Crucifixo com halteres',0,0,'fly','Deitado, abra e feche os braços em arco, mantendo leve flexão dos cotovelos.'],
  ['pushup','Flexão de braços',0,4,'pushup','Mantenha o corpo alinhado. Aproxime o peito do chão e empurre para voltar.'],
  ['pulldown','Puxada na polia alta',1,2,'pull','Puxe a barra em direção ao alto do peito e retorne com controle.'],
  ['row','Remada baixa',1,2,'row','Sentado, traga o puxador ao abdômen, levando os cotovelos para trás.'],
  ['barrow','Remada curvada',1,1,'bent','Incline o tronco a partir do quadril e traga a barra em direção ao abdômen.'],
  ['pullup','Barra fixa',1,4,'pullup','Eleve o corpo em direção à barra, flexionando os cotovelos. Desça com controle.'],
  ['dumbrow','Remada unilateral',1,0,'bent','Apoie a mão livre e puxe o halter em direção ao quadril. Repita do outro lado.'],
  ['squat','Agachamento livre',2,1,'squat','Apoie a barra na parte alta das costas. Flexione quadris e joelhos e volte a ficar de pé.'],
  ['goblet','Agachamento goblet',2,6,'squat','Segure o peso junto ao peito. Agache mantendo os pés apoiados e volte.'],
  ['legpress','Leg press',2,3,'legpress','Apoie as costas e o quadril no encosto. Flexione os joelhos e empurre a plataforma com os pés.'],
  ['extension','Cadeira extensora',2,3,'extension','Ajuste o eixo da máquina à altura dos joelhos. Eleve o apoio estendendo as pernas e volte.'],
  ['legcurl','Mesa flexora',2,3,'legcurl','De bruços, aproxime os calcanhares dos glúteos e volte lentamente.'],
  ['lunge','Afundo com halteres',2,0,'lunge','Mantenha um pé à frente do outro. Flexione os joelhos e suba. Alterne os lados.'],
  ['bridge','Ponte de glúteos',3,4,'bridge','Deitado, mantenha os pés apoiados e eleve o quadril. Desça com controle.'],
  ['thrust','Elevação pélvica',3,1,'thrust','Apoie a parte alta das costas no banco. Eleve o quadril com a barra apoiada sobre ele e volte.'],
  ['press','Desenvolvimento com halteres',4,0,'press','Eleve os halteres a partir da altura dos ombros e retorne devagar.'],
  ['military','Desenvolvimento militar',4,1,'press','Partindo da frente dos ombros, empurre a barra acima da cabeça e retorne.'],
  ['lateral','Elevação lateral',4,0,'lateral','Eleve os braços pelas laterais até a altura dos ombros e desça com controle.'],
  ['front','Elevação frontal',4,0,'front','Eleve os halteres à frente até a altura dos ombros e retorne.'],
  ['rear','Crucifixo inverso',4,3,'rear','Com o peito apoiado, abra os braços para os lados e volte à frente.'],
  ['curl','Rosca direta',5,1,'curl','Com os cotovelos junto ao tronco, flexione os braços para elevar a barra e volte.'],
  ['hammer','Rosca martelo',5,0,'curl','Mantenha as palmas voltadas uma para a outra enquanto eleva e abaixa os halteres.'],
  ['altcurl','Rosca alternada',5,0,'curl','Eleve um halter por vez, alternando os braços e mantendo os cotovelos próximos ao corpo.'],
  ['cablecurl','Rosca na polia baixa',5,2,'curl','Com os cotovelos junto ao corpo, puxe o acessório em direção aos ombros e retorne.'],
  ['triceps','Tríceps na polia alta',6,2,'triceps','Mantenha os cotovelos perto do corpo e estenda os braços para baixo. Retorne devagar.'],
  ['french','Tríceps francês',6,0,'french','Com os braços acima da cabeça, flexione os cotovelos para levar o halter atrás da cabeça e estenda.'],
  ['rope','Tríceps com corda',6,2,'triceps','Estenda os cotovelos puxando a corda para baixo. Separe as pontas no final e retorne.'],
  ['cablecrunch','Abdominal na polia',7,2,'crunch','Ajoelhado, mantenha a corda junto à cabeça e aproxime o peito da pelve. Volte devagar.'],
  ['crunch','Abdominal no solo',7,4,'floor','Deitado com os joelhos flexionados, retire os ombros do chão e retorne.'],
  ['calf','Panturrilha sentada',8,3,'calf','Com a frente dos pés apoiada, eleve os calcanhares e abaixe devagar.'],
  ['legcalf','Panturrilha no leg press',8,3,'legcalf','Mantenha os joelhos estáveis e movimente a plataforma com a ponta dos pés.']
]
export const catalog = rows.map(([id,name,g,e,pose,tip])=>({id,name,group:groups[g],equipment:gear[e],pose,tip}))
export function normalize(s) {
  return s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim()
}
export function search(list, query='', group='', equipment='') {
  const words = normalize(query).split(/\s+/)
  return list.filter(x => (!group || x.group===group) && (!equipment || x.equipment===equipment)
    && words.every(w => normalize([x.name,x.group,x.equipment,x.secondary||''].join(' ')).includes(w)))
}
