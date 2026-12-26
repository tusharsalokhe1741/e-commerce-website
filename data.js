// DEMO catalogue (sample photos from DummyJSON). Replaced by Firebase later.
const art = (t, c) => "data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="${c}"/><text x="50" y="56" font-size="14" fill="#667" text-anchor="middle">${t}</text></svg>`);
const pic = (p, f = "thumbnail") => `https://cdn.dummyjson.com/product-images/${p}/${f}.webp`;
const M = "mobile-accessories/", DEMO = [
["Electronics",M+"apple-airpods-max-silver","Studio Wireless Headphones",2499,3999,4.8,"Sound Society"],
["Electronics",M+"apple-airpods","Wireless Earbuds",1299,2999,4.5,"Sound Society"],
["Electronics","smartphones/iphone-13-pro","Pro Smartphone 128GB",54999,62999,4.7,"NextWave Store"],
["Electronics",M+"apple-watch-series-4-gold","Smart Watch Gold",8999,12999,4.6,"NextWave Store"],
["Fashion","mens-shoes/nike-air-jordan-1-red-and-black","High Top Sneakers",4899,6999,4.7,"Form & Field"],
["Fashion","mens-shoes/puma-future-rider-trainers","Retro Running Trainers",2199,3499,4.3,"Form & Field"],
["Accessories","mens-watches/brown-leather-belt-watch","Classic Leather Watch",1299,2499,4.6,"Minute Studio"],
["Accessories","womens-bags/prada-women-bag","Everyday Tote Bag",1599,2299,4.9,"Sunday Objects"],
["Accessories","sunglasses/classic-sun-glasses","Classic Sunglasses",699,1299,4.2,"Sunday Objects"],
["Home","furniture/annibale-colombo-sofa","Soft Form Sofa",24999,32999,4.8,"Habitat Edit"],
["Home","home-decoration/table-lamp","Bedside Table Lamp",899,1499,4.4,"Habitat Edit"],
["Beauty","beauty/red-lipstick","Matte Red Lipstick",399,599,4.1,"Kind Rituals"],
["Sports","sports-accessories/cricket-bat","Cricket Bat",1499,2199,4.5,"Active Arena"],
["Sports","sports-accessories/basketball","Match Basketball",799,1199,4.0,"Active Arena"]
].map(([cat,p,name,price,mrp,rating,shop],i) => ({id:i+1,name,cat,price,mrp,rating,shop,stock:12,imgs:[pic(p),pic(p,"1")],
desc:`${name} by ${shop}. Sample listing for preview, with 7-day returns and Cash on Delivery.`}));
