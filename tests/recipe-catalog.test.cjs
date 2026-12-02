const test = require("node:test");
const assert = require("node:assert/strict");
const catalog = require("../src/site/_data/recipeCatalog");
test("catalog contains unique published recipe URLs and excludes ideas",()=>{
  const {recipes,byPath,categories}=catalog();
  assert.ok(recipes.length >= 9);
  assert.equal(new Set(recipes.map(r=>r.url)).size,recipes.length);
  assert.equal(Object.keys(byPath).length,recipes.length);
  assert.ok(categories.includes("Obiady"));
  assert.ok(!categories.includes("Przepisy do sprawdzenia"));
  assert.ok(recipes.every(r=>r.url.startsWith("/") && r.url.endsWith("/")));
});
test("chicken metadata and complete ingredient search",()=>{
  const r=catalog().recipes.find(r=>r.url==="/kurczak-w-sosie-miodowo-musztardowym/");
  assert.ok(r);assert.equal(r.servings,4);
  assert.match(r.search,/600 g filetu z kurczaka/);
  assert.match(r.search,/400 g brokułów/);
  assert.doesNotMatch(r.search,/Obierz i pokrój ziemniaki/);
});
test("legacy photos and absent serving counts",()=>{
  const r=catalog().recipes.find(r=>r.url==="/nalesniki/");
  assert.ok(r.cover.startsWith("/img/user/"));
  assert.equal(r.servings,null);
});
