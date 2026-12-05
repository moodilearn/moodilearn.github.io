/* BYTE LAP scroll reveal — v1.5.0 */
(()=>{
"use strict";
const root=document.documentElement;
const reduceMotion=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const selectors=[
  "main > section",
  ".section-heading",
  ".category-card",
  ".product-card",
  ".editorial-panel",
  ".article-card",
  ".benefit"
];
const revealSelector=selectors.join(",");
const applyReveal=scope=>{
  const nodes=scope.querySelectorAll(revealSelector);
  nodes.forEach((node,index)=>{
    if(node.classList.contains("scroll-reveal")) return;
    node.classList.add("scroll-reveal");
    const parent=node.parentElement;
    const siblings=parent?[...parent.querySelectorAll(":scope > "+node.tagName)]:[];
    const position=Math.max(0,siblings.indexOf(node));
    node.style.setProperty("--reveal-delay",Math.min(position*95,380)+"ms");
    if(node.matches(".category-card,.product-card,.article-card,.benefit")){
      node.classList.add(position%3===0?"reveal-from-right":position%3===1?"reveal-zoom":"reveal-from-left");
    }else if(node.matches(".editorial-panel")){
      node.classList.add("reveal-from-left");
    }
  });
};
if(reduceMotion){return;}
applyReveal(document);
root.classList.add("is-reveal-ready");
if(!("IntersectionObserver" in window)){
  document.querySelectorAll(".scroll-reveal").forEach(node=>node.classList.add("is-visible"));
  return;
}
const observer=new IntersectionObserver(entries=>{
  entries.forEach(entry=>{
    if(!entry.isIntersecting)return;
    entry.target.classList.add("is-visible");
    observer.unobserve(entry.target);
  });
},{threshold:.12,rootMargin:"0px 0px -7% 0px"});
const observe=scope=>scope.querySelectorAll(".scroll-reveal:not(.is-visible)").forEach(node=>observer.observe(node));
observe(document);
const gridObserver=new MutationObserver(records=>{
  records.forEach(record=>record.addedNodes.forEach(node=>{
    if(node.nodeType!==1)return;
    if(node.matches(revealSelector))applyReveal(node.parentElement||document);
    else applyReveal(node);
  }));
  observe(document);
});
document.querySelectorAll("#featured-products,#all-products,#similar-products").forEach(grid=>{
  gridObserver.observe(grid,{childList:true});
});
})();
