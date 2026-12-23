(() => {
  "use strict";
  const norm = s => String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/ł/g,"l");
  const theme = document.getElementById("recipe-theme");
  if(theme){
    const refresh = () => theme.setAttribute("aria-pressed", String(document.documentElement.dataset.recipeTheme === "dark"));
    refresh();
    theme.addEventListener("click", () => {
      const next = document.documentElement.dataset.recipeTheme === "dark" ? "light" : "dark";
      document.documentElement.dataset.recipeTheme = next;
      try { localStorage.setItem("nasze-przepisy-theme",next); } catch {}
      refresh();
    });
  }
  const search = document.getElementById("recipe-search");
  if(search){
    const cards = [...document.querySelectorAll(".recipe-card")];
    const filters = [...document.querySelectorAll("[data-category][aria-pressed]")];
    let category = "";
    function filter(){
      const words = norm(search.value).trim().split(/\s+/).filter(Boolean);
      let count = 0;
      for(const card of cards){
        const show = (!category || card.dataset.category === category) && words.every(w=>norm(card.dataset.search).includes(w));
        card.hidden = !show;
        if(show) count++;
      }
      document.getElementById("recipe-count").textContent = count + " / " + cards.length + " przepisów";
      document.getElementById("recipe-empty").hidden = count !== 0;
    }
    function select(c){
      category = c;
      filters.forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.category === c)));
      filter();
    }
    filters.forEach(b=>b.addEventListener("click",()=>select(b.dataset.category)));
    search.addEventListener("input",filter);
    document.getElementById("recipe-reset").addEventListener("click",()=>{search.value="";select("");search.focus();});
    filter();
  }
  const article = document.getElementById("recipe-content");
  if(!article) return;
  const heading = [...article.querySelectorAll("h1,h2,h3,h4")].find(h=>norm(h.textContent).includes("skladniki"));
  const items = [];
  if(heading){
    const level = Number(heading.tagName.slice(1));
    for(let n=heading.nextElementSibling;n;n=n.nextElementSibling){
      // Subheadings group ingredients; only a sibling or higher heading ends the section.
      if(/^H[1-6]$/.test(n.tagName) && Number(n.tagName.slice(1)) <= level) break;
      if(n.tagName !== "UL") continue;
      for(const li of n.children){
        if(li.tagName !== "LI" || li.querySelector("ul,ol")) continue;
        const old = li.querySelector('input[type="checkbox"]');
        if(old){old.remove(); }
        const label = document.createElement("label");
        const cb = document.createElement("input");cb.type="checkbox";
        const span = document.createElement("span");
        const existingLabel = li.querySelector("label");
        if(existingLabel){ while(existingLabel.firstChild) existingLabel.before(existingLabel.firstChild);existingLabel.remove(); }
        while(li.firstChild) span.append(li.firstChild);
        const firstText = document.createTreeWalker(span,NodeFilter.SHOW_TEXT);
        let node;
        while((node=firstText.nextNode()) && !node.textContent.trim()){}
        label.append(cb,span);li.append(label);li.classList.add("recipe-ingredient");
        cb.addEventListener("change",()=>li.classList.toggle("is-checked",cb.checked));
        if(node) items.push({node,original:node.textContent});
      }
    }
  }
  const input = document.getElementById("recipe-servings");
  if(input){
    const base=Number(input.dataset.original);
    const number = s => s.includes("/") ? Number(s.split("/")[0])/Number(s.split("/")[1]) : Number(s.replace(",","."));
    const fmt = n => new Intl.NumberFormat("pl-PL",{maximumFractionDigits:2}).format(n);
    const scale = (text,factor) => {
      if(factor===1) return text;
      const m = text.match(/^(\s*(?:\+\/-\s*|około\s+|ok\.\s+)?)(\d+\/\d+|\d+(?:[.,]\d+)?)(?:\s*([–-])\s*(\d+\/\d+|\d+(?:[.,]\d+)?))?(?=\s|[a-zA-Ząćęłńóśźż])/i);
      if(!m || /^(?:\s*[%×x]|\s*\d)/i.test(text.slice(m[0].length))) return text;
      const a=number(m[2]),b=m[4]?number(m[4]):null;
      if(!Number.isFinite(a)|| (b!==null&&!Number.isFinite(b)))return text;
      return m[1]+fmt(a*factor)+(b===null?"":"–"+fmt(b*factor))+text.slice(m[0].length);
    };
    function apply(){
      const n=Number(input.value);
      if(!Number.isInteger(n)||n<1||n>100)return;
      items.forEach(item=>{item.node.textContent=scale(item.original,n/base);});
    }
    input.addEventListener("input",apply);
    input.addEventListener("change",()=>{if(!Number.isInteger(+input.value)||+input.value<1||+input.value>100)input.value=base;apply();});
    document.getElementById("recipe-minus").addEventListener("click",()=>{input.value=Math.max(1,(+input.value||base)-1);apply();});
    document.getElementById("recipe-plus").addEventListener("click",()=>{input.value=Math.min(100,(+input.value||base)+1);apply();});
    document.getElementById("recipe-portion-reset").addEventListener("click",()=>{input.value=base;apply();});
  }
  const hero = document.querySelector(".recipe-hero-photo");
  if(hero){
    const original=[...article.querySelectorAll("img")].find(img=>img.getAttribute("src")===hero.getAttribute("src")||img.src===hero.src);
    if(original){const node=original.closest("picture")||original;node.hidden=true; if(node.parentElement?.tagName==="P" && node.parentElement.children.length===1 && !node.parentElement.textContent.trim())node.parentElement.hidden=true;}
  }
})();
