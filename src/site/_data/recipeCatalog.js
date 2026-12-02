const fs = require("node:fs");
const path = require("node:path");
const matter = require("gray-matter");
const site = path.resolve(__dirname, "..");
const root = path.join(site, "notes", "01_Prywatne", "Przepisy");
function walk(dir) {
  return fs.readdirSync(dir, {withFileTypes:true}).flatMap(e => {
    const p = path.join(dir,e.name);
    return e.isDirectory() ? walk(p) : e.isFile() && e.name.endsWith(".md") ? [p] : [];
  });
}
function localImage(value) {
  if(typeof value !== "string" || !value.startsWith("/img/user/")) return "";
  try {
    const decoded = decodeURIComponent(value);
    const target = path.resolve(site, "." + decoded);
    const imgRoot = path.join(site,"img","user");
    if(!target.startsWith(imgRoot + path.sep) || !/\.(png|jpe?g|webp|gif|avif)$/i.test(target) || !fs.existsSync(target)) return "";
    return decoded.split("/").map(encodeURIComponent).join("/");
  } catch { return ""; }
}
function field(body, name) {
  const match = body.match(new RegExp("\\*\\*"+name+":\\*\\*[ \\t]*([^\\r\\n]+)","i"));
  return match ? match[1].trim() : "";
}
module.exports = function() {
  const recipes = [];
  if(!fs.existsSync(root)) return {recipes,byPath:{},categories:[]};
  for(const file of walk(root)){
    const rel = path.relative(root,file).split(path.sep).join("/");
    const category = rel.split("/")[0];
    if(category === "Przepisy do sprawdzenia") continue;
    const {data,content} = matter(fs.readFileSync(file,"utf8"));
    if(data["dg-publish"] !== true && data["dg-publish"] !== "true") continue;
    const url = data.permalink;
    if(typeof url !== "string" || !/^\/[a-zA-Z0-9_/-]+\/$/.test(url) || url.includes("//")) continue;
    const props = data["dg-note-properties"] || {};
    const title = path.basename(file,".md");
    const ingredients = content.match(/^#{1,6}[^\n]*Składniki[^\n]*\n([\s\S]*?)(?=^#{1,6} |(?![\s\S]))/im)?.[1] || "";
    const images = Array.from(content.matchAll(/!\[[^\]\n]*\]\((\/img\/user\/[^)\s]+)\)/g),m=>localImage(m[1])).filter(Boolean);
    const cover = localImage(props.zdjecie || data.zdjecie) || images[0] || "";
    const rawServings = props.porcje ?? data.porcje ?? field(content,"Porcje").match(/^\d+/)?.[0];
    const servings = Number(rawServings);
    const time = props.czas_przygotowania ?? data.czas_przygotowania;
    const tags = [props.tags,data.tags,field(content,"Tagi")].flat().filter(Boolean).join(" ");
    recipes.push({
      title, category, url, cover,
      time: typeof time === "number" && time > 0 ? time + " min" : field(content,"Czas"),
      servings: Number.isInteger(servings) && servings > 0 && servings <= 100 ? servings : null,
      difficulty: props.trudnosc || data.trudnosc || field(content,"Trudność"),
      status: props.status || data.status || field(content,"Status"),
      search: [title,category,tags,ingredients].join(" "),
      filePath: "/notes/01_Prywatne/Przepisy/" + rel.slice(0,-3)
    });
  }
  const order = ["Śniadania i Kolacje","Obiady","Zupy","Sałatki","Ciasta i desery","Przekąski","Sosy i dodatki"];
  const rank = c => order.includes(c) ? order.indexOf(c) : order.length;
  recipes.sort((a,b)=>rank(a.category)-rank(b.category)||a.title.localeCompare(b.title,"pl"));
  return {recipes,byPath:Object.fromEntries(recipes.map(r=>[r.filePath,r])),categories:[...new Set(recipes.map(r=>r.category))]};
};
