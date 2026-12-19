/* Essence Hair Studio · comportamiento de la página
   Para la versión real: cambia WA (número de WhatsApp) y pon DEMO = false */
(function(){
"use strict";
var WA="529621270890";      // ← número de WhatsApp de Essence (con 52, sin espacios)
var DEMO=false;            // true = los mensajes llevan la etiqueta de ejemplo
var NEGOCIO="Essence Hair Studio";
var $=function(s,c){return (c||document).querySelector(s)}, $$=function(s,c){return Array.prototype.slice.call((c||document).querySelectorAll(s))};
var reduce=window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function wa(msg){
  if(DEMO) msg+="\n\n_(Mensaje de ejemplo · página hecha por TaPage)_";
  return "https://wa.me/"+WA+"?text="+encodeURIComponent(msg);
}
function saludo(){var h=new Date().getHours();return h<12?"Buen día":(h<19?"Buenas tardes":"Buenas noches")}
function openWA(msg){window.open(wa(msg),"_blank","noopener")}
var hola=function(){return saludo()+". Me gustaría agendar una cita en "+NEGOCIO+". ¿Me podrían apoyar con la disponibilidad?"};
$("#waLink").href=wa(hola());
$("#waFab").href=wa(hola());
$("#yr").textContent=new Date().getFullYear();

/* entrada */
window.addEventListener("load",function(){document.documentElement.classList.add("loaded")});
setTimeout(function(){document.documentElement.classList.add("loaded")},900);

/* revelar al hacer scroll */
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target)}})},{threshold:.12,rootMargin:"0px 0px -6% 0px"});
$$(".reveal").forEach(function(el){io.observe(el)});

/* menú */
var nav=$("#nav"),burger=$("#burger"),sheet=$("#sheet"),lastY=0;
function toggleMenu(open){burger.setAttribute("aria-expanded",open);sheet.classList.toggle("open",open);sheet.setAttribute("aria-hidden",!open);document.body.style.overflow=open?"hidden":""}
burger.addEventListener("click",function(){toggleMenu(burger.getAttribute("aria-expanded")!=="true")});
$$("a",sheet).forEach(function(a){a.addEventListener("click",function(){toggleMenu(false)})});
window.addEventListener("keydown",function(e){if(e.key==="Escape"){toggleMenu(false);closeLB()}});

/* scroll: menú que se esconde + parallax */
var ghost=$(".hero__ghost"),heroImg=$(".arch img"),ticking=false;
function onScroll(){
  var y=window.scrollY||0;
  nav.classList.toggle("hide",y>lastY&&y>160&&sheet.className.indexOf("open")<0);
  lastY=y;
  if(!reduce&&y<1400){
    ghost.style.transform="translate(-50%,"+(y*-0.12)+"px)";
    heroImg.style.transform="translateY("+(y*0.05)+"px) scale(1.05)";
  }
  var ag=$("#agenda").getBoundingClientRect();
  $("#waFab").classList.toggle("off",ag.top<window.innerHeight*0.7&&ag.bottom>0);
  ticking=false;
}
window.addEventListener("scroll",function(){if(!ticking){ticking=true;requestAnimationFrame(onScroll)}},{passive:true});
onScroll();

/* botón magnético */
if(!reduce&&window.matchMedia("(hover:hover)").matches){
  $$(".magnetic").forEach(function(b){
    b.addEventListener("mousemove",function(e){var r=b.getBoundingClientRect();b.style.transform="translate("+((e.clientX-r.left-r.width/2)*.18)+"px,"+((e.clientY-r.top-r.height/2)*.28)+"px)"});
    b.addEventListener("mouseleave",function(){b.style.transform=""});
  });
}

/* carrusel de servicios */
var rail=$("#rail"),bar=$("#railBar");
function step(){var c=$(".card",rail);return c.offsetWidth+18}
$("#next").addEventListener("click",function(){rail.scrollBy({left:step(),behavior:"smooth"})});
$("#prev").addEventListener("click",function(){rail.scrollBy({left:-step(),behavior:"smooth"})});
function prog(){var max=rail.scrollWidth-rail.clientWidth,p=max>0?rail.scrollLeft/max:0;bar.style.width="25%";bar.style.transform="translateX("+(p*300)+"%)"}
rail.addEventListener("scroll",prog,{passive:true});prog();
var down=false,sx=0,sl=0,moved=false;
rail.addEventListener("mousedown",function(e){down=true;moved=false;sx=e.pageX;sl=rail.scrollLeft});
window.addEventListener("mouseup",function(){if(down){down=false;rail.classList.remove("drag")}});
window.addEventListener("mousemove",function(e){if(!down)return;var dx=e.pageX-sx;if(Math.abs(dx)>4){moved=true;rail.classList.add("drag")}rail.scrollLeft=sl-dx});
rail.addEventListener("click",function(e){if(moved){e.preventDefault();e.stopPropagation();moved=false}},true);
$$(".ask").forEach(function(b){b.addEventListener("click",function(){
  var s=b.closest(".card").dataset.svc;
  openWA(saludo()+". Me interesa cotizar el servicio de *"+s+"* en "+NEGOCIO+".\n\nLargo de mi cabello (corto / medio / largo / extra largo): \n\nQuedo al pendiente. Gracias.")})});

/* selector “no sé cuál elegir” */
var recs={
 liso:{t:"Nanoplastia",d:"Es el alisado progresivo: reduce volumen, controla el frizz y deja un alisado más uniforme. La keratina también ayuda a un cabello más liso y manejable.",s:"Nanoplastia"},
 danado:{t:"Botox capilar",d:"Repara, nutre y revitaliza el cabello dañado, y mejora la apariencia de puntas maltratadas. Ojo: no alisa el cabello.",s:"Botox capilar"},
 frizz:{t:"Keratina",d:"Ayuda a controlar el frizz, suavizar la fibra y conseguir un cabello más disciplinado, con brillo y fácil de peinar.",s:"Keratina"},
 seco:{t:"Hidratación profunda",d:"Devuelve la humedad que el cabello necesita: combate la resequedad, aporta suavidad y brillo y mejora la flexibilidad.",s:"Hidratación profunda"}
};
$("#pickOpts").addEventListener("click",function(e){
  var b=e.target.closest("button");if(!b)return;
  $$("#pickOpts button").forEach(function(x){x.classList.toggle("on",x===b)});
  var r=recs[b.dataset.k];
  $("#pickRes").innerHTML="<b>Te recomendamos: "+r.t+"</b><span>"+r.d+"</span>";
  var a=document.createElement("button");a.className="pill pill--dark";a.textContent="Pedir esta recomendación";
  a.addEventListener("click",function(){openWA(saludo()+". Me interesa el servicio de *"+r.s+"* en "+NEGOCIO+". ¿Me podrían orientar para confirmar si es el ideal para mi cabello?\n\nQuedo al pendiente. Gracias.")});
  $("#pickRes").appendChild(a);
});

/* precios por largo */
var priceV=$("#priceV"),priceN=$("#priceN"),cur=1200,len2=$("#len2");
function fmt(n){return n.toLocaleString("es-MX")}
function countTo(to){
  if(reduce){priceV.textContent=fmt(to);cur=to;return}
  var from=cur,t0=null,d=550;cur=to;
  (function f(t){if(!t0)t0=t;var p=Math.min((t-t0)/d,1),e=1-Math.pow(1-p,3);priceV.textContent=fmt(Math.round(from+(to-from)*e));if(p<1)requestAnimationFrame(f)})(performance.now());
}
var lenMap={"Cabello corto":0,"Cabello medio":1,"Cabello largo":2,"Cabello extra largo":3};
$("#len").addEventListener("click",function(e){
  var b=e.target.closest("button");if(!b)return;
  $$("#len button").forEach(function(x){x.setAttribute("aria-checked",x===b)});
  priceN.textContent=b.dataset.n;countTo(+b.dataset.p);
  len2.selectedIndex=lenMap[b.dataset.n];
});
$("#priceGo").addEventListener("click",function(){$("#svc").selectedIndex=0});

/* galería */
var lb=$("#lb"),lbi=$("img",lb);
function closeLB(){lb.classList.remove("open");lb.setAttribute("aria-hidden","true")}
$$(".pola").forEach(function(p){p.addEventListener("click",function(){lbi.src=$("img",p).src;lbi.alt=$("img",p).alt;lb.classList.add("open");lb.setAttribute("aria-hidden","false")})});
lb.addEventListener("click",closeLB);

/* agenda de ejemplo */
var HORAS=["10:00 am","12:00 pm","2:00 pm","4:00 pm","6:00 pm"];
var today=new Date();today.setHours(0,0,0,0);
var view=new Date(today.getFullYear(),today.getMonth(),1),sel=null,hora=null;
function h(d,k){var s=d.getFullYear()*372+d.getMonth()*31+d.getDate()+(k||0)*7;s=(s*9301+49297)%233280;return s%100}
function fullDay(d){return h(d,0)<22}
function takenSlot(d,i){return fullDay(d)||h(d,i+1)<28}
function mes(d){var s=d.toLocaleDateString("es-MX",{month:"long",year:"numeric"});return s.charAt(0).toUpperCase()+s.slice(1)}
function render(){
  $("#mTitle").textContent=mes(view);
  var g=$("#grid");g.innerHTML="";
  var first=view.getDay(),days=new Date(view.getFullYear(),view.getMonth()+1,0).getDate();
  for(var i=0;i<first;i++)g.appendChild(document.createElement("span"));
  var limit=new Date(today);limit.setDate(limit.getDate()+75);
  for(var n=1;n<=days;n++){
    var d=new Date(view.getFullYear(),view.getMonth(),n),b=document.createElement("button");
    b.type="button";b.className="d";b.textContent=n;
    var past=d<today,far=d>limit;
    if(past||far)b.disabled=true;
    else if(fullDay(d)){b.classList.add("full");b.disabled=true;b.title="Ocupado"}
    else b.classList.add("ok");
    if(+d===+today)b.classList.add("today");
    if(sel&&+d===+sel)b.classList.add("sel");
    (function(dd,bb){bb.addEventListener("click",function(){sel=dd;hora=null;render();slots();upd()})})(d,b);
    g.appendChild(b);
  }
  $("#mPrev").disabled=view<=new Date(today.getFullYear(),today.getMonth(),1);
  $("#mNext").disabled=new Date(view.getFullYear(),view.getMonth()+1,1)>limit;
  $("#mPrev").style.opacity=$("#mPrev").disabled?.3:1;$("#mNext").style.opacity=$("#mNext").disabled?.3:1;
}
function fechaTxt(d){var s=d.toLocaleDateString("es-MX",{weekday:"long",day:"numeric",month:"long"});return s.charAt(0).toUpperCase()+s.slice(1)}
function slots(){
  var box=$("#slots");box.innerHTML="";
  if(!sel){box.innerHTML='<p class="muted">Primero elige una fecha.</p>';$("#chosenDate").textContent="Elige un día en el calendario";return}
  $("#chosenDate").textContent=fechaTxt(sel);
  HORAS.forEach(function(t,i){
    var b=document.createElement("button");b.type="button";b.className="slot";b.textContent=t;
    if(takenSlot(sel,i))b.disabled=true;
    if(hora===t)b.classList.add("on");
    b.addEventListener("click",function(){hora=t;slots();upd()});
    box.appendChild(b);
  });
}
function upd(){
  var ok=sel&&hora;$("#confirm").disabled=!ok;
  $("#hint").textContent=ok?"Te llevamos a WhatsApp con tu cita lista para confirmar.":(sel?"Ahora elige una hora.":"Elige fecha y hora para continuar.");
}
$("#mPrev").addEventListener("click",function(){view=new Date(view.getFullYear(),view.getMonth()-1,1);render()});
$("#mNext").addEventListener("click",function(){view=new Date(view.getFullYear(),view.getMonth()+1,1);render()});
$("#place").addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;$$("#place button").forEach(function(x){x.classList.toggle("on",x===b)})});
$("#bookForm").addEventListener("submit",function(e){
  e.preventDefault();if(!sel||!hora)return;
  var nm=$("#nm").value.trim(),lugar=$("#place .on").dataset.v;
  openWA(saludo()+". Me gustaría agendar una cita en "+NEGOCIO+" con los siguientes datos:\n\n*SOLICITUD DE CITA*\n*Servicio:* "+$("#svc").value+"\n*Largo del cabello:* "+len2.value+"\n*Fecha:* "+fechaTxt(sel)+"\n*Hora:* "+hora+"\n*Atención:* "+lugar+(nm?"\n*Nombre:* "+nm:"")+"\n\nQuedo al pendiente de su confirmación. Muchas gracias.");
});
render();slots();upd();
})();