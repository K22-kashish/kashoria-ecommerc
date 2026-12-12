(function(){
  "use strict";
  function init(){
    document.querySelectorAll(".kp-budget-card").forEach(card=>{
      const ceiling=Number(card.dataset.budget);
      const count=[...document.querySelectorAll("#productGrid .product-card")].filter(item=>{
        const price=Number((item.querySelector(".price")?.textContent||"").replace(/[^0-9.]/g,""));
        return price>0&&price<=ceiling;
      }).length;
      const note=card.querySelector(".kp-budget-count");
      if(note)note.textContent=`${count} handmade finds in the collection`;
    });
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
})();
