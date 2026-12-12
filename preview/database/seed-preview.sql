INSERT IGNORE INTO categories(name,slug,display_order) VALUES
('Crochet Bouquets','crochet-bouquets',1),('Keychains','keychains',2),('Hair Accessories','hair-accessories',3),
('Amigurumi Toys','amigurumi-toys',4),('Phone Charms','phone-charms',5),('Bag Charms','bag-charms',6);

INSERT IGNORE INTO products(name,slug,description,price,original_price,sku,stock,prep_days,active,featured,bestseller,new_arrival)
VALUES
('The Rosie Bouquet','the-rosie-bouquet','A forever bouquet, hand stitched petal by petal. Made to make someone feel very loved.',1890,2200,'PREVIEW-ROSIE',8,'5–7 days',1,1,1,1),
('Little Love Heart','little-love-heart','A tiny handmade heart to take a little love everywhere.',390,NULL,'PREVIEW-HEART',18,'2–3 days',1,0,0,1),
('Daisy Days Hair Clip','daisy-days-hair-clip','A cheerful crochet daisy, finished by hand and made for everyday magic.',520,650,'PREVIEW-DAISY',12,'3–4 days',1,0,0,1),
('Milo the Mini Bear','milo-the-mini-bear','A soft little companion, crocheted with care and ready for a forever home.',1290,NULL,'PREVIEW-MILO',6,'5–7 days',1,0,0,1),
('Petal Phone Charm','petal-phone-charm','A delicate floral charm with a playful, personal touch.',690,NULL,'PREVIEW-PETAL',10,'3–5 days',1,0,0,1),
('Sunday Market Tote','sunday-market-tote','A sweet crochet detail for your favourite everyday bag.',990,1190,'PREVIEW-TOTE',7,'4–6 days',1,0,1,1);

INSERT IGNORE INTO product_categories(product_id,category_id)
SELECT p.id,c.id FROM products p JOIN categories c ON c.slug=CASE p.slug
  WHEN 'the-rosie-bouquet' THEN 'crochet-bouquets' WHEN 'little-love-heart' THEN 'keychains'
  WHEN 'daisy-days-hair-clip' THEN 'hair-accessories' WHEN 'milo-the-mini-bear' THEN 'amigurumi-toys'
  WHEN 'petal-phone-charm' THEN 'phone-charms' WHEN 'sunday-market-tote' THEN 'bag-charms' END
WHERE p.slug IN ('the-rosie-bouquet','little-love-heart','daisy-days-hair-clip','milo-the-mini-bear','petal-phone-charm','sunday-market-tote');

INSERT INTO product_images(product_id,url,alt_text,sort_order)
SELECT p.id,seed.url,p.name,0 FROM products p JOIN (
  SELECT 'the-rosie-bouquet' slug,'https://images.unsplash.com/photo-1490750967868-88aa4486c946?auto=format&fit=crop&w=900&q=85' url UNION ALL
  SELECT 'little-love-heart','https://images.unsplash.com/photo-1518895949257-7621c3c786d7?auto=format&fit=crop&w=900&q=85' UNION ALL
  SELECT 'daisy-days-hair-clip','https://images.unsplash.com/photo-1496747611176-843222e1e57c?auto=format&fit=crop&w=900&q=85' UNION ALL
  SELECT 'milo-the-mini-bear','https://images.unsplash.com/photo-1559454403-b8fb88521f11?auto=format&fit=crop&w=900&q=85' UNION ALL
  SELECT 'petal-phone-charm','https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=900&q=85' UNION ALL
  SELECT 'sunday-market-tote','https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=900&q=85'
) seed ON seed.slug=p.slug
WHERE NOT EXISTS(SELECT 1 FROM product_images old WHERE old.product_id=p.id AND old.url=seed.url);

INSERT INTO product_colours(product_id,name,is_custom)
SELECT p.id,seed.colour,seed.custom FROM products p JOIN (
  SELECT 'the-rosie-bouquet' slug,'Blush' colour,0 custom UNION ALL SELECT 'the-rosie-bouquet','Ivory',0 UNION ALL SELECT 'the-rosie-bouquet','Custom colour',1 UNION ALL
  SELECT 'little-love-heart','Rose',0 UNION ALL SELECT 'little-love-heart','Cherry',0 UNION ALL SELECT 'little-love-heart','Lavender',0 UNION ALL SELECT 'little-love-heart','Custom colour',1 UNION ALL
  SELECT 'daisy-days-hair-clip','Butter',0 UNION ALL SELECT 'daisy-days-hair-clip','Ivory',0 UNION ALL SELECT 'daisy-days-hair-clip','Sage',0 UNION ALL
  SELECT 'milo-the-mini-bear','Honey',0 UNION ALL SELECT 'milo-the-mini-bear','Oat',0 UNION ALL SELECT 'milo-the-mini-bear','Custom colour',1 UNION ALL
  SELECT 'petal-phone-charm','Pink',0 UNION ALL SELECT 'petal-phone-charm','Peach',0 UNION ALL SELECT 'petal-phone-charm','Lilac',0 UNION ALL
  SELECT 'sunday-market-tote','Oat',0 UNION ALL SELECT 'sunday-market-tote','Blush',0 UNION ALL SELECT 'sunday-market-tote','Terracotta',0
) seed ON seed.slug=p.slug
WHERE NOT EXISTS(SELECT 1 FROM product_colours old WHERE old.product_id=p.id AND old.name=seed.colour);

INSERT IGNORE INTO coupons(code,discount_type,discount_value,min_purchase,max_discount,active)
VALUES('WELCOME10','percent',10,0,500,1);
