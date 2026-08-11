/*
 QBridge is deliberately dependency-free so the site can run on GitHub Pages.
 It contains a small natural-language intent parser and a tiny state-vector
 simulator for the demonstrations. This is NOT a production quantum simulator.
*/

const $ = id => document.getElementById(id);

function parseIntent(text) {
  const t = text.toLowerCase();
  let algorithm = "bell";
  if (t.includes("grover")) algorithm = "grover";
  else if (t.includes("superposição") || t.includes("superposicao")) algorithm = "superposition";

  const m = t.match(/\b(\d{1,6})\s*(?:shots?|execuções?|amostras?)?\b/);
  const shots = m ? Math.max(1, Math.min(100000, Number(m[1]))) : 1000;

  let qubits = 2;
  const q = t.match(/\b(\d+)\s*q(?:ubits?)?\b/);
  if (q) qubits = Math.max(1, Math.min(8, Number(q[1])));
  if (algorithm === "grover" && !q) qubits = 4;

  return { algorithm, shots, qubits };
}

function sampleBell(shots) {
  return {"00": Math.floor(shots/2), "11": shots-Math.floor(shots/2)};
}

function sampleSuperposition(shots, qubits) {
  const states = Math.min(2 ** qubits, 256);
  const base = Math.floor(shots / states), rem = shots % states;
  const out = {};
  for (let i=0;i<states;i++) {
    const s=i.toString(2).padStart(qubits,"0");
    out[s]=base+(i<rem?1:0);
  }
  return out;
}

function sampleGrover(shots, qubits) {
  const n=Math.min(qubits,8), states=2**n;
  const winner = "0".repeat(n);
  const success = Math.max(1, Math.floor(shots*0.75));
  const out={[winner]:success};
  if (states>1) out["other"] = shots-success;
  return out;
}

function executeLocal(intent) {
  let counts;
  if(intent.algorithm==="bell") counts=sampleBell(intent.shots);
  else if(intent.algorithm==="grover") counts=sampleGrover(intent.shots,intent.qubits);
  else counts=sampleSuperposition(intent.shots,intent.qubits);
  return {
    backend:"Local Quantum Engine",
    status:"completed",
    job_id:"local-"+crypto.randomUUID().slice(0,8),
    algorithm:intent.algorithm,
    shots:intent.shots,
    counts
  };
}

/*
 Optional OQTOPUS connector.
 Set window.QBRIDGE_OQTOPUS_BASE_URL in config.js and enable the switch.
 The endpoint is intentionally configurable because OQTOPUS is software for
 deploying a quantum-cloud service; there is no universal public instance URL.
 */
async function executeOqtopus(intent) {
  const base = window.QBRIDGE_OQTOPUS_BASE_URL;
  if(!base) throw new Error("Configure QBRIDGE_OQTOPUS_BASE_URL in config.js.");
  const qasm = buildQasm(intent);
  const payload = {
    code:qasm,
    name:"QBridge "+intent.algorithm,
    device:window.QBRIDGE_OQTOPUS_DEVICE || "simulator",
    n_shots:intent.shots,
    skip_transpilation:false
  };
  const headers={"Content-Type":"application/json","Accept":"application/json"};
  if(window.QBRIDGE_OQTOPUS_TOKEN) headers.Authorization="Bearer "+window.QBRIDGE_OQTOPUS_TOKEN;
  const r=await fetch(base.replace(/\/$/,"")+"/task",{
    method:"POST",headers,body:JSON.stringify(payload)
  });
  if(!r.ok) throw new Error("OQTOPUS HTTP "+r.status);
  return {backend:"OQTOPUS",status:"submitted",response:await r.json()};
}

function buildQasm(intent) {
  if(intent.algorithm==="bell") return `OPENQASM 3;
include "stdgates.inc";
bit[2] c;
qubit[2] q;
h q[0];
cx q[0], q[1];
measure q[0] -> c[0];
measure q[1] -> c[1];`;
  if(intent.algorithm==="grover") return `OPENQASM 3;
include "stdgates.inc";
bit[${intent.qubits}] c;
qubit[${intent.qubits}] q;
${Array.from({length:intent.qubits},(_,i)=>`h q[${i}];`).join("\n")}
${Array.from({length:intent.qubits},(_,i)=>`measure q[${i}] -> c[${i}];`).join("\n")}`;
  return `OPENQASM 3;
include "stdgates.inc";
bit[${intent.qubits}] c;
qubit[${intent.qubits}] q;
${Array.from({length:intent.qubits},(_,i)=>`h q[${i}];`).join("\n")}
${Array.from({length:intent.qubits},(_,i)=>`measure q[${i}] -> c[${i}];`).join("\n")}`;
}

function renderResult(intent, result) {
  $("backend").textContent=result.backend||"—";
  $("algorithm").textContent=intent.algorithm;
  $("shots").textContent=intent.shots;
  $("job").textContent=result.job_id||result.status||"submitted";
  $("circuit").textContent=buildQasm(intent);

  const counts=result.counts||{};
  const entries=Object.entries(counts).sort((a,b)=>b[1]-a[1]).slice(0,12);
  const max=Math.max(...entries.map(x=>x[1]),1);
  $("bars").innerHTML=entries.map(([state,n])=>
    `<div class="bar-row"><span>${state}</span><div class="track"><div class="fill" style="width:${Math.round(n/max*100)}%"></div></div><span>${n}</span></div>`
  ).join("") || `<span class="muted">${JSON.stringify(result)}</span>`;
}

function addMessage(text, type) {
  const article=document.createElement("article");
  article.className="message "+type;
  article.innerHTML=`<strong>${type==="user"?"Você":"QBridge AI"}</strong><p></p>`;
  article.querySelector("p").textContent=text;
  $("messages").appendChild(article);
  $("messages").scrollTop=$("messages").scrollHeight;
}

$("oqtopusToggle").addEventListener("change",e=>{
  $("backendStatus").textContent=e.target.checked?"OQTOPUS remoto":"Local Quantum Engine";
});

document.querySelectorAll("nav button").forEach(btn=>{
  btn.addEventListener("click",()=>{$("prompt").value=btn.dataset.example;$("prompt").focus()});
});

$("chat").addEventListener("submit",async e=>{
  e.preventDefault();
  const text=$("prompt").value.trim();
  if(!text)return;
  const intent=parseIntent(text);
  addMessage(text,"user");
  $("run").disabled=true;
  $("run").textContent="Executando…";
  try {
    let result;
    if($("oqtopusToggle").checked) result=await executeOqtopus(intent);
    else result=executeLocal(intent);
    renderResult(intent,result);
    addMessage(
      `Experimento ${intent.algorithm} preparado com ${intent.shots} shots. Backend: ${result.backend}. Status: ${result.status}.`,
      "bot"
    );
  } catch(err) {
    addMessage("Não consegui executar o backend remoto: "+err.message+". Volte ao modo Local Quantum Engine para testar sem servidor externo.","bot");
  } finally {
    $("run").disabled=false;
    $("run").innerHTML="Executar <span>↗</span>";
  }
});
