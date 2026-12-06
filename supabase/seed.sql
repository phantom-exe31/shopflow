-- Run once AFTER schema.sql.
insert into products (name, category, price, stock, emoji, description) values
 ('Wireless Earbuds','Electronics',25,30,'🎧','Bluetooth earbuds with a charging case.'),
 ('Solar Power Bank','Electronics',28,18,'🔋','10,000mAh, charges from the sun or the wall.'),
 ('Phone Stand','Electronics',6,50,'📱','Adjustable desk stand for phones and tablets.'),
 ('Canvas Backpack','Fashion',24,22,'🎒','Water-resistant, fits a 15-inch laptop.'),
 ('Running Sneakers','Fashion',38,15,'👟','Lightweight everyday trainers.'),
 ('Cotton T-Shirt','Fashion',9,60,'👕','Soft 100% cotton, several sizes.'),
 ('Ceramic Mug Set','Home',14,25,'☕','Set of four 300ml mugs.'),
 ('LED Desk Lamp','Home',17,20,'💡','Dimmable lamp with USB charging port.'),
 ('Throw Blanket','Home',16,0,'🛋️','Warm fleece blanket (currently sold out).'),
 ('Notebook Pack','Stationery',5,80,'📓','Three A5 hardcover notebooks.'),
 ('Gel Pen Set','Stationery',4,70,'🖊️','12 smooth-writing gel pens.'),
 ('Scientific Calculator','Stationery',15,12,'🧮','Approved for school exams.');

-- Make yourself admin AFTER you have signed up in the app (replace the email):
-- update profiles set role = 'admin' where id = (select id from auth.users where email = 'you@example.com');
