-- ONE ROOF: starter data (the same products, services and rates the app ships with).
-- Safe to run more than once: existing rows are left alone.

insert into public.products (id, name, category, price, mrp, bulk_price, bulk_qty, stock, tag, sort) values
  ('p0', 'Maha PPC Cement, 50 kg bag', 'Cement', 360, 380, 335, 10, 200, 'Smooth finish', 0),
  ('p1', 'Adani ACC Suraksha Power PPC Cement, 50 kg bag', 'Cement', 370, 420, 350, 10, 150, 'No hairline cracks', 1),
  ('p2', 'TRUEGRIT Triple Washed M-Sand, 25 kg', 'Sand & Plaster', 150, 150, 0, 0, 300, '10–12 sqft per bag', 2),
  ('p3', 'Alagar Super Plast Gypsum Plaster, 25 kg', 'Sand & Plaster', 295, 315, 275, 10, 80, 'No water curing', 3),
  ('p4', 'JSW Enduro Plast Ready Mix Plaster, 40 kg', 'Sand & Plaster', 305, 340, 285, 10, 60, '', 4),
  ('p5', 'Saint-Gobain Gyproc Xpert+ Punning Plaster, 25 kg', 'Sand & Plaster', 395, 440, 0, 0, 40, '', 5),
  ('p6', 'Steel Plastering Trowel, 10 inch', 'Masonry Tools', 180, 220, 0, 0, 50, 'Rust-free blade', 6),
  ('p7', 'Taparia Hammer, 800 g', 'Masonry Tools', 320, 380, 0, 0, 30, 'Wooden handle', 7),
  ('p8', 'Waterproofing Compound, 5 kg', 'Chemicals', 640, 720, 600, 5, 25, 'Leak-proof terrace', 8),
  ('p9', 'Asian Paints TruCare Wall Putty, 20 kg', 'Chemicals', 880, 980, 840, 5, 40, 'Smooth walls', 9),
  ('p10', 'Plyneer Neem MR Grade Plywood, 8x4 ft, 18 mm', 'Plywood', 1850, 2100, 1780, 5, 20, 'Termite resistant', 10),
  ('p11', 'Finolex FR PVC Wire, 1.5 sq mm, 90 m coil', 'Electrical', 1650, 1900, 1590, 3, 35, 'Flame retardant', 11),
  ('p12', 'Astral CPVC Pipe, 1 inch, 3 m', 'Plumbing', 260, 300, 240, 10, 60, 'Hot and cold water', 12)
on conflict (id) do nothing;

insert into public.services (id, kind, name_en, name_ta, desc_en, desc_ta, rate, icon, sort) values
  ('w1', 'worker', 'Mason', 'கொத்தனார்', 'Brickwork, plastering and tiling', 'செங்கல் வேலை, பூச்சு, டைல்ஸ்', 900, 'trowel', 0),
  ('w2', 'worker', 'Helper', 'சித்தாள்', 'Carries material and mixes mortar', 'பொருள் தூக்குதல், கலவை', 600, 'user', 1),
  ('w3', 'worker', 'Electrician', 'எலக்ட்ரீஷியன்', 'Wiring, switches and light fittings', 'வயரிங், சுவிட்ச், லைட்', 1000, 'bolt', 2),
  ('w4', 'worker', 'Plumber', 'பிளம்பர்', 'Pipes, taps and tank lines', 'குழாய், டேப் வேலை', 1000, 'wrench', 3),
  ('w5', 'worker', 'Painter', 'பெயிண்டர்', 'Putty, primer and wall paint', 'புட்டி, ப்ரைமர், பெயிண்ட்', 850, 'paint', 4),
  ('w6', 'worker', 'Carpenter', 'தச்சர்', 'Doors, frames and shelves', 'கதவு, சட்டம், அலமாரி', 1000, 'hammer', 5),
  ('r1', 'rent', 'Concrete mixer', 'மிக்சர் மெஷின்', 'For concrete and mortar mixing', 'கான்கிரீட், கலவைக்கு', 1500, 'mixer', 6),
  ('r2', 'rent', 'Scaffolding set (10 frames)', 'சாரம் செட் (10 ஃப்ரேம்)', 'Safe access to high walls', 'உயர வேலைக்கு', 400, 'ladder', 7),
  ('r3', 'rent', 'Needle vibrator', 'வைப்ரேட்டர்', 'Compacts fresh concrete', 'கான்கிரீட் இறுக்க', 600, 'bolt', 8),
  ('r4', 'rent', 'Tile cutter', 'டைல் கட்டர்', 'Clean cuts for floor and wall tiles', 'டைல்களை நேராக வெட்ட', 350, 'grid', 9),
  ('r5', 'rent', 'Water pump', 'நீர் பம்ப்', 'Curing and pumping out water', 'க்யூரிங், தண்ணீர் இறைக்க', 300, 'drop', 10),
  ('v1', 'visit', 'Free site visit', 'இலவச ஆய்வு', '', '', 0, 'pin', 11)
on conflict (id) do nothing;

insert into public.daily_rates (id, name_en, name_ta, unit_en, unit_ta, price, prev_price, sort) values
  ('r1', 'Cement (PPC) 50 kg', 'சிமெண்ட் (PPC) 50 கிலோ', 'per bag', 'ஒரு மூட்டை', 360, 368, 0),
  ('r2', 'M-Sand', 'எம்-மணல்', 'per unit', 'ஒரு யூனிட்', 1450, 1400, 1),
  ('r3', 'Steel 8 mm', 'கம்பி 8 மி.மி', 'per kg', 'ஒரு கிலோ', 58, 58, 2),
  ('r4', 'Bricks', 'செங்கல்', 'per 1000', '1000-க்கு', 8500, 8300, 3),
  ('r5', 'Blue metal 20 mm', 'ஜல்லி 20 மி.மி', 'per unit', 'ஒரு யூனிட்', 1300, 1300, 4)
on conflict (id) do nothing;

insert into public.shop_settings (id, shop_name, address, opens, closes, rates_date)
values (1, 'ONE ROOF', 'Main Road, Thammampatti, Salem 636113', '08:00', '20:00', current_date)
on conflict (id) do nothing;
