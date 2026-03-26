let dados = JSON.parse(localStorage.getItem('dados')) || [];
let grafico1, grafico2;

function salvar(){
localStorage.setItem('dados', JSON.stringify(dados));
}

function agora(){
return new Date().getTime();
}

function formatarData(data){
if(!data) return "-";
const d = new Date(Number(data));
return isNaN(d) ? "-" : d.toLocaleString();
}

function render(lista = dados){

let ativos = dados.filter(d => d.ativo !== false);

tabela.innerHTML = "";

lista.forEach((r,i) => {
if(r.ativo === false) return;

tabela.innerHTML += `
<tr>
<td>${r.lote}</td>
<td>${r.fornecedor}</td>
<td>${r.cor}</td>
<td>${r.qtd}</td>
<td>${r.origem}</td>
<td>${formatarData(r.data)}</td>
<td>
<button onclick="remover(${i})">❌</button>
<button onclick="reutilizar(${i})">🔁</button>
</td>
</tr>`;
});

total.innerText = ativos.length;
metros.innerText = ativos.reduce((a,b)=>a+Number(b.qtd||0),0);
tempo.innerText = tempoMedio();

atualizarGraficos();
}

function tempoMedio(){
let ativos = dados.filter(d=>d.ativo!==false);
if(ativos.length < 2) return "-";

let tempos=[];
for(let i=1;i<ativos.length;i++){
let t1=new Date(ativos[i-1].data);
let t2=new Date(ativos[i].data);
tempos.push((t2-t1)/60000);
}

return (tempos.reduce((a,b)=>a+b,0)/tempos.length).toFixed(1)+" min";
}

function atualizarGraficos(){

let ativos = dados.filter(d=>d.ativo!==false);

let cores={};
ativos.forEach(d=>{
cores[d.cor]=(cores[d.cor]||0)+Number(d.qtd);
});

if(grafico1) grafico1.destroy();
if(document.getElementById("graficoCores")){
grafico1 = new Chart(graficoCores,{
type:'bar',
data:{labels:Object.keys(cores),datasets:[{data:Object.values(cores)}]}
});
}

if(grafico2) grafico2.destroy();
if(document.getElementById("graficoTempo")){
grafico2 = new Chart(graficoTempo,{
type:'line',
data:{
labels:ativos.map(d=>formatarData(d.data)),
datasets:[{data:ativos.map(d=>d.qtd)}]
}
});
}
}

function add(){
let r = {
fornecedor: fornecedor.value,
cor: cor.value,
qtd: qtd.value,
origem: origem.value,
lote: lote.value,
data: agora(),
ativo: true
};

dados.push(r);
salvar();
render();
gerar(r);
}

function remover(index){
if(confirm("Deseja excluir?")){
dados[index].ativo=false;
salvar();
render();
}
}

function reutilizar(index){
let r=dados[index];
dados.push({...r,data:agora(),ativo:true});
salvar();
render();
}

function gerar(r){
bwipjs.toCanvas(code,{
bcid:'datamatrix',
text:JSON.stringify(r),
scale:4
});
}

function imprimir(){
let w=window.open();
w.document.write(code.outerHTML);
w.print();
}

function buscar(){
let t=busca.value.toLowerCase();
render(dados.filter(r=>r.ativo!==false && Object.values(r).some(v=>String(v).toLowerCase().includes(t))));
}

function view(v){
['home','dashboardSimples','dashboardAvancado','cadastro','scanner']
.forEach(id=>document.getElementById(id).classList.add('hidden'));

document.getElementById(v).classList.remove('hidden');

if(v==='scanner') iniciarScanner();
}

function iniciarScanner(){
const html5QrCode = new Html5Qrcode("reader");

html5QrCode.start(
{ facingMode:"environment" },
{ fps:10 },
qr=>{
try{
let data=JSON.parse(qr);
dados.push({...data,data:agora(),ativo:true});
salvar();
render();
html5QrCode.stop();
}catch{
alert("Código inválido");
}
}
);
}

render();
view('home');