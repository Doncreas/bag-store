-- Seed Blush Luxe sample catalogue.
insert into public.categories (name,name_sw,slug,image_url,sort_order) values
('Handbags','Mikoba','handbags','https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=1200',1),
('Totes','Mikoba ya Mkono','totes','https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=1200',2),
('Crossbody','Mikoba ya Kibandiko','crossbody','https://images.unsplash.com/photo-1594223274512-ad4803739b7c?w=1200',3),
('Clutches','Mikoba Midogo','clutches','https://images.unsplash.com/photo-1566150905458-1bf1fc113f0d?w=1200',4),
('Backpacks','Makabati ya Mgongo','backpacks','https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=1200',5),
('Limited Editions','Matoleo Machache','limited-editions','https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=1200',6)
on conflict (slug) do nothing;

insert into public.collections (name,name_sw,slug,description,banner_url,is_active) values
('The Blush Edit','Mkusanyo wa Blush','blush-edit','Soft tones and elegant silhouettes for every occasion','https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=1600',true),
('City Essentials','Vifaa vya Jiji','city-essentials','Polished everyday bags made for movement','https://images.unsplash.com/photo-1594223274512-ad4803739b7c?w=1600',true),
('Evening Icons','Mikoba ya Jioni','evening-icons','Compact statement pieces for after dark','https://images.unsplash.com/photo-1566150905458-1bf1fc113f0d?w=1600',true)
on conflict (slug) do nothing;

insert into public.delivery_zones (name,regions,fee_tzs,estimated_days,is_active) values
('Dar es Salaam',array['Dar es Salaam'],5000,1,true),
('Arusha',array['Arusha'],12000,3,true),
('Mwanza',array['Mwanza'],15000,4,true),
('Dodoma',array['Dodoma'],12000,3,true),
('Zanzibar',array['Unguja','Pemba'],18000,5,true),
('Nationwide Courier',array['Dodoma','Arusha','Mwanza','Mbeya','Moshi','Morogoro','Iringa','Tabora','Tanga','Rukwa','Ruvuma','Kigoma','Lindi','Mtwara','Shinyanga','Singida','Kagera','Geita','Katavi','Njombe','Songwe','Simiyu'],25000,7,true);

with names as (
  select * from (values
    ('Amara Structured Tote','Amara Tote Iliyoundwa','Structured Tote'),
    ('Zuri Crescent Bag','Zuri Crescent','Crescent Bag'),
    ('Sanaa Mini Crossbody','Sanaa Mini ya Kibandiko','Crossbody'),
    ('Kenza Chain Clutch','Kenza Clutch ya Mnyororo','Clutch'),
    ('Amani City Backpack','Amani Backpack ya Jiji','Backpack'),
    ('Imani Day Bag','Imani Day Bag','Handbag'),
    ('Nala Soft Shoulder Bag','Nala Soft Shoulder','Handbag'),
    ('Faraja Woven Tote','Faraja Tote ya Kifungu','Tote'),
    ('Maua Bow Mini','Maua Bow Mini','Clutch'),
    ('Aziza Leather Satchel','Aziza Leather Satchel','Handbag'),
    ('Neema Compact Bag','Neema Compact Bag','Crossbody'),
    ('Asha Evening Clutch','Asha Clutch ya Jioni','Clutch'),
    ('Pendo Metro Tote','Pendo Metro Tote','Tote'),
    ('Jade Sculpted Bag','Jade Sculpted Bag','Handbag'),
    ('Mikono Travel Backpack','Mikono Travel Backpack','Backpack'),
    ('Dalia Weekend Tote','Dalia Weekend Tote','Tote'),
    ('Safia Mini Bucket','Safia Mini Bucket','Handbag'),
    ('Tulia Slouch Bag','Tulia Slouch Bag','Handbag'),
    ('Hewa Sling Bag','Hewa Sling Bag','Crossbody'),
    ('Baraka Box Clutch','Baraka Box Clutch','Clutch'),
    ('Raha Everyday Tote','Raha Everyday Tote','Tote'),
    ('Lulu Gem Crossbody','Lulu Gem Crossbody','Crossbody'),
    ('Nuru Luxury Bag','Nuru Luxury Bag','Handbag'),
    ('Kilele Limited Edition','Kilele Limited Edition','Limited Edition')
  ) as t(name,name_sw,category)
),
numbered as (
  select row_number() over () as n,* from names
)
insert into public.products (
  name,name_sw,slug,description,description_sw,category_id,brand,material,
  base_price_tzs,compare_at_price_tzs,status,is_featured,is_new_arrival,is_best_seller
)
select
  n.name,n.name_sw,
  lower(regexp_replace(n.name,'[^a-zA-Z0-9]+','-','g')),
  'A refined '||n.category||' crafted for elegant everyday style.',
  n.category||' iliyoundwa kwa ustadi kwa mtindo wa kila siku.',
  c.id,'Blush Luxe',
  case n.n % 4 when 0 then 'Textured vegan leather' when 1 then 'Smooth vegan leather' when 2 then 'Woven raffia' else 'Recycled nylon' end,
  (45000 + (n.n % 9)*45000),
  case when n.n % 3=0 then (45000 + (n.n % 9)*45000 + 50000 + (n.n % 3)*25000) else null end,
  'active',
  n.n <= 6,n.n <= 12,n.n % 4 in (0,1)
from numbered n
join public.categories c on c.name = case
  when n.category='Limited Edition' then 'Limited Editions'
  when n.category='Crescent Bag' then 'Crossbody'
  when n.category='Crossbody' then 'Crossbody'
  when n.category='Clutch' then 'Clutches'
  when n.category='Backpack' then 'Backpacks'
  when n.category='Tote' then 'Totes'
  else 'Handbags' end;

insert into public.product_collections (product_id,collection_id)
select p.id,c.id
from public.products p cross join public.collections c
where (p.is_featured and c.slug='blush-edit')
   or (p.is_best_seller and c.slug='city-essentials')
   or (p.is_new_arrival and c.slug='evening-icons');

with numbered_products as (
  select p.*, row_number() over (order by p.slug) as product_number
  from public.products p
),
colors(color_code,color_name,color_hex,ordinal) as (
  values
    ('BLSH','Blush','#F3E1DC',1),
    ('ESP','Espresso','#2B1D16',2),
    ('CHM','Champagne','#C8A96A',3),
    ('SGE','Sage','#A9B8A0',4)
)
insert into public.product_variants
  (product_id,sku,color_name,color_hex,size,price_tzs,stock_quantity,low_stock_threshold)
select
  p.id,
  upper(replace(p.slug,'-',''))||'-'||c.color_code,
  c.color_name,
  c.color_hex,
  'One size',
  p.base_price_tzs,
  8+((p.product_number*2+c.ordinal)%18),
  5
from numbered_products p
cross join colors c
where c.ordinal <= 2 + (p.product_number % 3);

with numbered_products as (
  select p.*, row_number() over (order by p.slug) as product_number
  from public.products p
),
photos(sort_order,url) as (
  values
    (1,'https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=900&auto=format&fit=crop'),
    (2,'https://images.unsplash.com/photo-1594223274512-ad4803739b7c?w=900&auto=format&fit=crop'),
    (3,'https://images.unsplash.com/photo-1566150905458-1bf1fc113f0d?w=900&auto=format&fit=crop'),
    (4,'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=900&auto=format&fit=crop')
)
insert into public.product_images (product_id,url,alt_text,sort_order)
select p.id,
       replace(p.url, 'w=900', 'w=900&sig='||p.product_number),
       'Blush Luxe '||p.name,
       p.sort_order
from (
  select np.*,ph.sort_order,ph.url
  from numbered_products np
  cross join photos ph
) p;
