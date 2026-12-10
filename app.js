{
const D = DATA.items, U = DATA.unres;
const COL = {C:"#404040",H:"#ffffff",O:"#e02020",N:"#2050e0",Cl:"#20b020",Zn:"#7D80B0",Mg:"#5DA9E9",Fe:"#B5462E"};
const FC = ["#2A9D8F","#5a5a5a","#E9A23B","#7D80B0"], FN = ["Pectin C","GO C","DCF C","Oxide"];
const TAG = {ok:"t-ok",warn:"t-warn",tr:"t-tr",info:"t-info"};
const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
let done = {}; try { done = JSON.parse(localStorage.getItem("pl-checked") || "{}"); } catch(e) {}
const save = () => { try { localStorage.setItem("pl-checked", JSON.stringify(done)); } catch(e) {} };
const viewer = $3Dmol.createViewer(document.getElementById("v"), {backgroundAlpha:0});
let cur = null, spinning = false;
function fragOf(d, i){ let s=0; for(const [n,k] of d.frag){ s+=n; if(i<s) return k; } return 0; }
function colorfunc(a){ if(a.elem!=="C" || document.getElementById("colour").value==="elem") return COL[a.elem]||"#f0f"; return FC[fragOf(cur,a.index)]; }
function applyStyle(){
  const st = document.getElementById("style").value;
  viewer.removeAllShapes();
  if (st === "sphere") viewer.setStyle({}, {sphere:{colorfunc, scale:1.0}});
  else if (st === "stick") viewer.setStyle({}, {stick:{colorfunc, radius:0.14}});
  else viewer.setStyle({}, {stick:{colorfunc, radius:0.13}, sphere:{colorfunc, scale:0.25}});
  viewer.removeAllLabels();
  if (document.getElementById("showhb").checked && cur && cur.hb.length){
    const at = viewer.getModel().selectedAtoms({});
    cur.hb.forEach(h => {
      const H = at[+h[1]], A = at[+h[2].replace(/\D/g,"")];
      if(!H||!A) return;
      viewer.addCylinder({start:{x:H.x,y:H.y,z:H.z},end:{x:A.x,y:A.y,z:A.z},radius:0.06,color:"#1f5f99",dashed:true,fromCap:1,toCap:1});
      viewer.addLabel(h[3]+" Å",{position:{x:(H.x+A.x)/2,y:(H.y+A.y)/2,z:(H.z+A.z)/2},fontSize:11,fontColor:"#1f5f99",backgroundColor:"#ffffff",backgroundOpacity:0.8,borderThickness:0,inFront:true});
    });
  }
  viewer.render();
}
function legend(){
  const els=[...new Set(cur.xyz.trim().split("\n").slice(2).map(l=>l.trim().split(/\s+/)[0]))];
  const fr = document.getElementById("colour").value==="frag";
  let h = els.filter(e=>!(fr&&e==="C")).map(e=>`<span><i style="background:${COL[e]||'#f0f'}"></i>${esc(e)}</span>`).join("");
  if(fr) h = cur.frag.map(f=>`<span><i style="background:${FC[f[1]]}"></i>${FN[f[1]]}</span>`).join("") + h;
  if(cur.hb.length && document.getElementById("showhb").checked) h += `<span><i style="background:none;border:2px dashed #1f5f99;border-radius:0;height:0;width:16px"></i>H-bond</span>`;
  document.getElementById("legend").innerHTML = h;
}
function show(d){
  cur = d; viewer.removeAllModels(); viewer.addModel(d.xyz,"xyz");
  applyStyle(); viewer.zoomTo(); viewer.render(); legend();
  document.querySelectorAll(".item").forEach(e=>e.classList.toggle("on", e.dataset.id===d.id));
  const rows = d.rows.map(r=>`<tr><td>${esc(r[0])}</td><td class="n">${esc(r[1])}</td></tr>`).join("");
  const hb = d.hb.length ? `<h3>Hydrogen bonds from the coordinates</h3><table><tr><th>Donor</th><th>H</th><th>Acceptor</th><th>H···A</th><th>Angle</th></tr>${d.hb.map(h=>`<tr><td>${esc(h[0])}</td><td>${esc(h[1])}</td><td>${esc(h[2])}</td><td class="n">${esc(h[3])} Å</td><td class="n">${esc(h[5])}°</td></tr>`).join("")}</table>` : (d.frag && d.cls!=="info" ? `<h3>Hydrogen bonds</h3><p class="small">None meet the criteria between components.</p>` : "");
  const ct = d.ct.length ? `<h3>Closest contacts between components</h3><table><tr><th>Pair</th><th>Closest</th><th>Heavy-atom pairs ≤ 4 Å</th></tr>${d.ct.map(c=>`<tr><td>${esc(c[0])}</td><td class="n">${esc(c[1])} Å</td><td class="n">${esc(c[2])}</td></tr>`).join("")}</table>` : "";
  const star = d.star ? `<div class="starbox">★ Selected for ${esc(d.figs.join(", "))}<label><input type="checkbox" id="chk" ${done[d.id]?"checked":""}> I have checked this structure</label></div>` : "";
  document.getElementById("info").innerHTML = `<h2>${d.star?"★ ":""}${esc(d.name)}</h2><span class="tag ${TAG[d.cls]}">${esc(d.status)}</span>${star}
   <h3>Data</h3><table>${rows}<tr><td>Atoms</td><td class="n">${d.atoms}</td></tr></table>${hb}${ct}
   ${d.note?`<div class="warn">${esc(d.note)}</div>`:""}
   <h3>Source file</h3><p class="small">${esc(d.src)}<br>SHA-256 ${esc(d.sha)}… (${d.shacheck==="audit-match"?"matches the final identity audit":"single archived copy"})</p>`;
  const c = document.getElementById("chk"); if(c) c.onchange = () => { if(c.checked) done[d.id]=1; else delete done[d.id]; save(); buildList(); };
}
function counts(){ const st=D.filter(d=>d.star); const n=st.filter(d=>done[d.id]).length;
  document.getElementById("k1").textContent=D.length; document.getElementById("k2").textContent=st.length; document.getElementById("k3").textContent=n+" / "+st.length;
  document.getElementById("prog").textContent = n===st.length ? "All selected structures checked." : (st.length-n)+" selected structures still to check."; }
function buildList(){
  const f = document.getElementById("search").value.trim().toLowerCase(), only = document.getElementById("onlystar").checked;
  const box = document.getElementById("items"); let g=null, h="";
  D.filter(d=>(!only||d.star) && (!f || (d.name+" "+d.group+" "+d.id).toLowerCase().includes(f))).forEach(d=>{
    if(d.group!==g){ g=d.group; h+=`<div class="grp">${esc(g)}</div>`; }
    h+=`<div class="item${d.star?" star":""}${done[d.id]?" done":""}${cur&&cur.id===d.id?" on":""}" data-id="${esc(d.id)}" tabindex="0"><span class="nm">${esc(d.name)}</span><span class="tag ${TAG[d.cls]}">${esc(d.cls==="ok"?"validated":d.cls==="tr"?"transformed":d.cls==="warn"?"provisional":"start")}</span></div>`;
  });
  box.innerHTML = h || `<p class="small" style="padding:12px">No structures match.</p>`; counts();
}
document.getElementById("items").addEventListener("click", e=>{ const it=e.target.closest(".item"); if(it) show(D.find(d=>d.id===it.dataset.id)); });
document.getElementById("items").addEventListener("keydown", e=>{ if(e.key==="Enter"){ const it=e.target.closest(".item"); if(it) show(D.find(d=>d.id===it.dataset.id)); }});
document.getElementById("search").oninput = buildList;
document.getElementById("onlystar").onchange = buildList;
document.getElementById("style").onchange = applyStyle;
document.getElementById("colour").onchange = () => { applyStyle(); legend(); };
document.getElementById("showhb").onchange = () => { applyStyle(); legend(); };
document.getElementById("spin").onclick = () => { spinning=!spinning; viewer.spin(spinning?"y":false); };
document.getElementById("reset").onclick = () => { viewer.zoomTo(); viewer.render(); };
document.querySelector("#unres tbody").innerHTML = U.map(u=>`<tr><td>${esc(u[1])}</td><td>${esc(u[2])}</td><td>${esc(u[3])}</td></tr>`).join("");
buildList();
show(D.find(d=>d.id==="DE75_GO_DCF_FaceA") || D[0]);
window.addEventListener("resize", () => viewer.resize());
}
