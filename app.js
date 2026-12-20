const $=id=>document.getElementById(id), modal=$('modal'),arrival=$('arrival'),departure=$('departure'),people=$('people')
const rooms=[
['Suíte Jardim',2,480,'Cama queen e janela para o jardim. A luz da manhã entra pelas folhas das bananeiras.','26 m²'],
['Suíte Mar',2,690,'Cama king e varanda privativa com rede, de frente para o oceano.','34 m²'],
['Suíte Família',4,850,'Uma cama de casal e duas de solteiro no mesmo ambiente, com acesso direto ao jardim.','46 m²']]
const gallery=[['b q0','Jardim da pousada'],['b q1','Na praia'],['r q3','Café na varanda'],['b q2','Jantar no jardim'],['r q0','Suíte Jardim'],['r q1','Suíte Mar'],['r q2','Suíte Família'],['cover','Piscina à beira-mar']]
let current=0,photo=0,preferred=-1
function slide(i){
current=(i+3)%3
$('scene').className='photo '+['cover','b q0','b q1'][current]
$('dots').innerHTML=['Piscina','Pousada','Praia'].map((v,j)=>'<button aria-label="'+v+'" class="'+(current===j?'on':'')+'" onclick="slide('+j+')"></button>').join('')
}
slide(0)
$('menu').onclick=()=> $('menu').setAttribute('aria-expanded',$('nav').classList.toggle('open'))
$('nav').onclick=()=>{if($('nav').classList.contains('open'))$('menu').click()}
function show(html){$('content').innerHTML=html;if(!modal.open)modal.showModal();modal.scrollTop=0}
function money(n){return n.toLocaleString('pt-BR',{style:'currency',currency:'BRL',maximumFractionDigits:0})}
$('cards').innerHTML=rooms.map(([name,max,price,desc,size],i)=>`<article><button class="photo r q${i}" aria-label="Detalhes da ${name}" onclick="room(${i})"></button><h3>${name}</h3>${size} · Até ${max} pessoas<p>A partir de ${money(price)} por noite</p><button class="line" onclick="room(${i})">Ver suíte</button></article>`).join('')
function room(i){
let [name,max,price,desc,size]=rooms[i]
show(`<div class="photo r q${i}"></div><h3>${name}</h3>${size} · Até ${max} pessoas<p>${desc}</p><p>Ar-condicionado, Wi-Fi, frigobar, banheiro privativo, secador e roupa de cama. Café da manhã incluído.</p><button class="primary" onclick="book(${i})">Consultar estadia</button>`)
}
function details(list){return list.map(([q,a])=>'<details><summary>'+q+'</summary><p>'+a+'</p></details>').join('')}
$('tabs').innerHTML=details([['Café na varanda','Das 7h30 às 10h30, servimos frutas da estação, bolo de coco, café coado e tapiocas doces ou salgadas. Avise sobre restrições alimentares antes da chegada.'],['Praia e piscina','Pegue uma toalha na recepção e escolha entre os guarda-sóis na areia e as espreguiçadeiras da piscina. A piscina abre das 8h às 19h.'],['Jantar no jardim','Às sextas e aos sábados, das 19h às 22h, o jardim recebe mesas para dois ou para a família. A moqueca de peixe é feita sob encomenda e cobrada à parte.']])
let tabs=[...$('tabs').children]
tabs.forEach((d,i)=>{d.ontoggle=()=>{if(d.open){tabs.forEach(t=>{if(t!==d)t.open=false});$('activity').className='photo '+gallery[[2,1,3][i]][0];$('activity').ariaLabel=d.firstChild.textContent}}})
tabs[0].open=true
$('faq').innerHTML=details([['Quais são os horários de entrada e saída?','Check-in a partir das 14h e check-out até as 12h. Para chegar mais cedo ou sair depois, consulte a recepção.'],['O que está incluído na diária?','Café da manhã, Wi-Fi, piscina, toalhas de praia e estacionamento sujeito à disponibilidade. Traslados e jantares são cobrados à parte.'],['Posso levar crianças ou animais?','Crianças são bem-vindas e entram na contagem de hóspedes. Solicite berço com antecedência. A pousada não recebe animais de estimação.'],['Há quartos acessíveis?','Informe suas necessidades na consulta para verificar o acesso à suíte térrea, ao banheiro e às áreas comuns antes da reserva.'],['Como funciona o pagamento?','Após confirmar as datas com a equipe, a proposta prevê sinal de 30% e saldo no check-in. Este site não processa pagamentos.'],['Posso cancelar ou alterar as datas?','A proposta prevê cancelamento sem custo até sete dias antes da chegada. Para outros prazos e feriados, consulte as condições da tarifa antes de confirmar.']])
$('photos').innerHTML=gallery.map(([c,n],i)=>`<button class="photo ${c}" aria-label="Ampliar: ${n}" onclick="view(${i})"></button>`).join('')
function view(i){photo=(8+i)%8;let [c,n]=gallery[photo];show(`<div class="photo ${c}" role="img" aria-label="${n}"></div><div class="actions" id="light"><button class="round" aria-label="Anterior" onclick="view(photo-1)">‹</button>${n}<button class="round" aria-label="Próxima" onclick="view(photo+1)">›</button></div>`)}
modal.onkeydown=e=>{if($('light')&&['ArrowLeft','ArrowRight'].includes(e.key))view(photo+(e.key==='ArrowLeft'?-1:1))}
function day(date=new Date()){return new Date(date-date.getTimezoneOffset()*60000).toISOString().slice(0,10)}
function next(date){return new Date(Date.parse(date)+86400000).toISOString().slice(0,10)}
arrival.min=day();arrival.value=next(day())
arrival.onchange=()=>{if(arrival.value){departure.min=next(arrival.value);if(departure.value<departure.min)departure.value=departure.min}}
arrival.onchange();departure.value=next(departure.min)
for(const field of [arrival,departure])field.onclick=()=>{try{field.showPicker()}catch{}}
function book(i=-1){preferred=i;modal.close();$('booking').scrollIntoView({block:'center'});arrival.focus({preventScroll:true});try{arrival.showPicker()}catch{}}
const fmt=d=>d.split('-').reverse().join('/')
let nights
$('booking').onsubmit=e=>{
e.preventDefault();arrival.min=day();arrival.onchange()
if(!$('booking').reportValidity())return
nights=(departure.valueAsNumber-arrival.valueAsNumber)/86400000
quote()
}
function period(){return fmt(arrival.value)+' a '+fmt(departure.value)+' · '+nights+(nights===1?' noite':' noites')+' · '+people.selectedOptions[0].text}
function quote(){
let options=rooms.map((r,i)=>i).filter(i=>rooms[i][1]>=+people.value).sort((a,b)=>Number(b===preferred)-Number(a===preferred))
show('<h3>Sua estadia</h3><p>'+period()+'</p>'+(options.length?'Escolha uma suíte para preparar a consulta.':'Para grupos, consulte a combinação de duas ou mais suítes.')+options.map(i=>`<button class="choice" onclick="message(${i})"><b>${rooms[i][0]} · ${money(nights*rooms[i][2])}</b>${money(rooms[i][2])} por noite · Café incluso</button>`).join('')+(!options.length?'<button class="primary" onclick="message(-1)">Consultar grupo</button>':'')+'<p class="note">Valores ilustrativos. Disponibilidade e tarifa final dependem de confirmação da pousada.</p><button class="line" onclick="book()">Alterar datas</button>')
}
function message(i){
show('<h3>Consulta de reserva</h3><textarea id="msg" rows="6" aria-label="Mensagem para a pousada"></textarea><p>Escolha o contato da pousada no WhatsApp. Esta demonstração não envia a mensagem automaticamente nem confirma uma reserva.</p><div class="actions"><button class="primary" id="wa">Abrir WhatsApp</button><button class="line" id="copy">Copiar mensagem</button></div><button class="line" onclick="quote()">Voltar às opções</button>')
$('msg').value='Olá, Azulume! Gostaria de consultar '+(i<0?'suítes para um grupo': 'a '+rooms[i][0])+' para '+period()+'. '+(i<0?'':'Vi uma estimativa de '+money(nights*rooms[i][2])+'. ')+'Podem confirmar a disponibilidade e o valor total?'
$('wa').onclick=()=>window.open('https://wa.me/?text='+encodeURIComponent($('msg').value),'_blank','noopener')
$('copy').onclick=async()=>{try{await navigator.clipboard.writeText($('msg').value);$('copy').textContent='Copiada!'}catch{$('msg').select();$('copy').textContent='Selecione Copiar no menu'}}
}
function privacy(){show('<h3>Privacidade</h3><p>Os dados da consulta ficam na página enquanto ela está aberta. Ao abrir o WhatsApp, o texto da consulta é compartilhado com esse serviço. Você escolhe o destinatário e confirma o envio. O mapa abre no Google Maps.</p>')}
