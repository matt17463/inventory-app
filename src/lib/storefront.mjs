export function storefront(flag) {
 return flag === "soundmark" ? {name:"SoundMark Customs",url:"https://soundmarkcustoms.com"} : {name:"Skilled Crafting",url:"https://skilledcrafting.com"};
}
export const shop = storefront(import.meta.env?.VITE_PUBLIC_STOREFRONT);
export const examples = {schools:"Schools & PTOs",teams:"Sports teams",business:"Local businesses",shows:"Car shows",clubs:"Car clubs",shops:"Performance shops",fundraisers:"Fundraisers",weddings:"Weddings & events",coaches:"Coach recognition"};
export function guideFor(title,segment){
 return ({"Car show organizers":"shows","Performance shops":"shops","Car clubs":"clubs"})[title] || ({school:"schools",team:"teams",club:"teams",nonprofit:"fundraisers"})[segment] || "business";
}
export function exampleUrl(id){
 if(!Object.hasOwn(examples,id))throw new Error("Unknown audience");
 return "https://soundmarkcustoms.com/solutions/"+id+"/";
}