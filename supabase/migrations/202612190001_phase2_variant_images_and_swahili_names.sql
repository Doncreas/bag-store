with ranked_variants as (
  select
    v.id,
    v.product_id,
    row_number() over (
      partition by v.product_id
      order by
        case v.color_name
          when 'Blush' then 1
          when 'Espresso' then 2
          when 'Champagne' then 3
          when 'Sage' then 4
          else 5
        end,
        v.color_name,
        v.id
    ) as variant_number,
    count(*) over (partition by v.product_id) as variant_count
  from public.product_variants v
),
ranked_images as (
  select
    i.id,
    i.product_id,
    row_number() over (partition by i.product_id order by i.sort_order, i.id) as image_number
  from public.product_images i
),
image_assignments as (
  select images.id as image_id, variants.id as variant_id
  from ranked_images images
  join ranked_variants variants
    on variants.product_id = images.product_id
   and mod(images.image_number - 1, variants.variant_count) + 1 = variants.variant_number
)
update public.product_images images
set variant_id = assignments.variant_id
from image_assignments assignments
where images.id = assignments.image_id
  and images.variant_id is null;

update public.products
set name_sw = case slug
  when 'aziza-leather-satchel' then 'Mkoba wa Aziza wa Ngozi'
  when 'baraka-box-clutch' then 'Mkoba wa Mkono wa Baraka wa Umbo la Sanduku'
  when 'dalia-weekend-tote' then 'Mkoba wa Wikendi wa Dalia'
  when 'hewa-sling-bag' then 'Mkoba wa Kamba Begani wa Hewa'
  when 'imani-day-bag' then 'Mkoba wa Kila Siku wa Imani'
  when 'jade-sculpted-bag' then 'Mkoba wa Muundo wa Kipekee wa Jade'
  when 'kilele-limited-edition' then 'Toleo Maalum la Kilele'
  when 'lulu-gem-crossbody' then 'Mkoba wa Lulu wa Kamba Begani wenye Vito'
  when 'maua-bow-mini' then 'Mkoba Mdogo wa Maua wenye Upinde'
  when 'mikono-travel-backpack' then 'Mikono: Mkoba wa Mgongoni wa Safari'
  when 'neema-compact-bag' then 'Mkoba Mdogo wa Neema'
  when 'nuru-luxury-bag' then 'Mkoba wa Kifahari wa Nuru'
  when 'pendo-metro-tote' then 'Mkoba wa Mjini wa Pendo'
  when 'raha-everyday-tote' then 'Mkoba wa Kila Siku wa Raha'
  when 'safia-mini-bucket' then 'Mkoba Mdogo wa Umbo la Ndoo wa Safia'
  when 'tulia-slouch-bag' then 'Mkoba Laini wa Tulia'
  else name_sw
end
where name_sw = name
  and slug in (
    'aziza-leather-satchel',
    'baraka-box-clutch',
    'dalia-weekend-tote',
    'hewa-sling-bag',
    'imani-day-bag',
    'jade-sculpted-bag',
    'kilele-limited-edition',
    'lulu-gem-crossbody',
    'maua-bow-mini',
    'mikono-travel-backpack',
    'neema-compact-bag',
    'nuru-luxury-bag',
    'pendo-metro-tote',
    'raha-everyday-tote',
    'safia-mini-bucket',
    'tulia-slouch-bag'
  );
