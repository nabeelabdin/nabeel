const el = id => document.getElementById(id);
const items = [['Shirt',1.5],['Trousers',2],['Suit',5],['Dress',4]];
const states = ['Requested','Confirmed','Collected','Cleaning','Out for delivery','Completed'];
const money = value => value.toFixed(2) + ' JOD';
const providers = Array.from(el('provider').options);
el('items').innerHTML = items.map(([name, price],i) =>
  `<label class="item"><span>${name} · ${money(price)} base</span><input aria-label="${name} quantity" type="number" min="0" max="99" step="1" value="0" id="q${i}"></label>`).join('');
function localDay(){
  const now = new Date();
  return new Date(now.getTime()-now.getTimezoneOffset()*60000).toISOString().slice(0,10);
}
el('date').min = localDay();
function basket(){
  return items.map(([name,price],i)=>({name,price,count:Number(el('q'+i).value)}))
    .filter(item=>item.count>0 && Number.isInteger(item.count) && item.count<=99);
}
function quote(rate){
  const base = basket().reduce((sum,item)=>sum+item.price*item.count,0);
  return base ? Math.round((base*Number(rate)+Number(el('delivery').value))*100)/100 : 0;
}
function update(){
  el('confirmation').textContent = '';
  el('total').textContent = money(quote(el('provider').value));
  el('compare').innerHTML = basket().length ? providers.map((p,i)=>
    `<p class="${p.selected?'chosen':''}"><span>Provider ${'ABC'[i]} · ${p.text.split(' · ').pop()}</span><span>${money(quote(p.value))}</span></p>`).join('') : '';
}
el('booking').addEventListener('input',update);
el('booking').addEventListener('change',update);
const storageKey = 'freshloop-v4';
let orders = {}, current = '';
try { orders = JSON.parse(localStorage.getItem(storageKey)) || {}; } catch(e) {}
function save(){
  try { localStorage.setItem(storageKey,JSON.stringify(orders)); }
  catch(e){ el('track').querySelector('p').textContent='Browser storage unavailable. Orders last only until this page closes or reloads.'; }
}
function show(){
  const o = orders[current];
  el('status').textContent = o ? current+' · '+states[o.state]+' · '+money(o.total) : 'Demo order not found in this browser.';
  el('summary').textContent = o ? [
    o.provider, o.items.map(item=>item.count+' × '+item.name).join('  /  '),
    'Pickup: '+o.date+' · '+o.slot, o.delivery,
    'Garments: '+money(o.total-o.fee)+'  +  Delivery: '+money(o.fee)
  ].join('\n') : '';
  el('advance').hidden = !o || o.state>=states.length-1;
}
el('booking').addEventListener('submit',event=>{
  event.preventDefault();
  el('date').min=localDay();
  if (!el('booking').reportValidity()) return;
  if(!basket().length){el('confirmation').textContent='Select at least one garment.';el('q0').focus();return;}
  current='FL-'+Date.now().toString(36).toUpperCase();
  orders[current]={items:basket(),provider:el('provider').selectedOptions[0].text,
    date:el('date').value,slot:el('slot').value,delivery:el('delivery').selectedOptions[0].text,
    fee:Number(el('delivery').value),total:quote(el('provider').value),state:0};
  save();
  el('confirmation').innerHTML='Demo order '+current+' created. No payment or real booking was made. <a href="#track">View order summary</a>';
  el('reference').value=current;
  show();
  el('estimate').scrollIntoView({block:'center'});
});
el('tracking').addEventListener('submit',event=>{
  event.preventDefault();
  current=el('reference').value.trim().toUpperCase();
  show();
});
el('advance').addEventListener('click',()=>{
  const order=orders[current];
  if(order && order.state<states.length-1){order.state++;save();show();}
});
update();
