"use strict";
const $ = s => document.querySelector(s);
const mobile = $(".mobile");
const menu = $("#nav");
function expand(open) {
  mobile.setAttribute("aria-expanded",String(open));
  menu.classList.toggle("open",open);
}
mobile.addEventListener("click",()=>expand(!menu.classList.contains("open")));
document.addEventListener("click",e=>{if(!mobile.contains(e.target))expand(false)});
document.addEventListener("keydown",e=>{
  if(e.key==="Escape" && menu.classList.contains("open")) { expand(false);mobile.focus(); }
});
document.addEventListener("focusin",e=>{
  if(!menu.contains(e.target) && e.target!==mobile)expand(false);
});
const tabs=Array.from(document.querySelectorAll('[role="tab"]'));
const editor=$("#editor");
const previews=[editor.cloneNode(), ...$("#views").content.querySelectorAll("img")];
const captions=[
  ["Project report.docx","Write a report, track edits and share it as a .docx file."],
  ["Sales review.xlsx","Compare sales, calculate totals and turn figures into charts."],
  ["Studio brochure.pdf","Edit text, highlight a passage or add your signature to a PDF."],
  ["The next wave.pptx","Build a deck, animate your slides and present offline."]
];
function select(index) {
  tabs.forEach((tab,i)=>{
    tab.setAttribute("aria-selected",String(i===index));
    tab.tabIndex=i===index?0:-1;
  });
  $(".explore").dataset.view=String(index);
  $("#example").setAttribute("aria-labelledby",tabs[index].id);
  $("#description").textContent=captions[index][1];
  $(".bar span").textContent=captions[index][0];
  editor.src=previews[index].getAttribute("src");
  editor.alt=previews[index].alt;
}
tabs.forEach((tab,i)=>{
  tab.addEventListener("click",()=>select(i));
  tab.addEventListener("keydown",e=>{
    const n=tabs.length;
    const vertical=matchMedia("(max-width:520px)").matches ? {ArrowUp:(i+n-2)%n,ArrowDown:(i+2)%n} : {};
    const index={...vertical,Home:0,End:n-1,ArrowRight:(i+1)%n,ArrowLeft:(i+n-1)%n}[e.key];
    if(index===undefined)return;
    e.preventDefault();select(index);tabs[index].focus();
  });
});
function setGuide(platform) {
  for (const button of document.querySelectorAll(".platforms button")) {
    const active=button.dataset.platform===platform;
    button.setAttribute("aria-pressed",String(active));
    document.getElementById(button.getAttribute("aria-controls")).hidden=!active;
  }
}
setGuide(/^Win/i.test(navigator.platform) ? "win" : "mac");
for (const button of document.querySelectorAll("[data-platform]")) {
  button.addEventListener("click",()=>setGuide(button.dataset.platform));
}
for(const opener of document.querySelectorAll("[data-open]")){
  opener.addEventListener("click",()=>{
    opener.closest("dialog")?.close();
    const dialog=document.getElementById(opener.dataset.open);
    if(dialog.id==="zoom"){
      const image=dialog.querySelector("img");
      image.src=editor.src;image.alt=editor.alt;
    }
    dialog.showModal();
    if(dialog.id==="zoom")dialog.querySelector("div").scrollLeft=0;
  });
}
for(const dialog of document.querySelectorAll("dialog")){
  dialog.querySelector(".close").addEventListener("click",()=>dialog.close());
  dialog.addEventListener("click",e=>{
    if(e.target.closest("a"))dialog.close();
    if(e.target!==dialog)return;
    const b=dialog.getBoundingClientRect();
    if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dialog.close();
  });
}
for (const link of document.querySelectorAll('a[href$=".dmg"]')) {
  link.addEventListener("click",e=>{
    if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||link.closest("#next"))return;
    link.closest("dialog")?.close();
    $("#next").showModal();
  });
}
