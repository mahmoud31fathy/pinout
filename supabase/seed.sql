-- Sample catalog. Prices are examples, not real quotes.
insert into public.categories (id, slug, name, position) values
  (1, 'boards',   'Boards',            1),
  (2, 'sensors',  'Sensors',           2),
  (3, 'wireless', 'Wireless',          3),
  (4, 'displays', 'Displays',          4),
  (5, 'outputs',  'Relays and outputs', 5),
  (6, 'power',    'Power',             6),
  (7, 'passives', 'Passives and wire', 7);

create temporary table seed (
  sku text, name text, category_id smallint, drawing text, egp numeric, stock int, reorder int,
  description text, specs jsonb
);

insert into seed values
('BRD-ESP32-38', 'ESP32 dev board, 38 pin', 1, 'devboard', 320, 42, 15,
 'Dual-core board with Wi-Fi and Bluetooth. A good master for a sensor network, with pins to spare for relays and a screen.',
 '[["Logic","3.3 V"],["Supply","5 V, USB"],["Wireless","Wi-Fi, Bluetooth"],["Pins","38"]]'),
('BRD-ESP32-C3', 'ESP32-C3 mini board', 1, 'miniboard', 210, 18, 10,
 'Small single-core board for sensor nodes that only need a few pins.',
 '[["Logic","3.3 V"],["Supply","5 V, USB-C"],["Wireless","Wi-Fi, Bluetooth LE"],["Pins","16"]]'),
('BRD-NANO-328', 'Nano board, ATmega328P', 1, 'miniboard', 185, 26, 10,
 'Breadboard-friendly 5 V board. No radio, so pair it with an nRF24L01 for wireless.',
 '[["Logic","5 V"],["Supply","5 V, USB"],["Clock","16 MHz"],["Pins","30"]]'),
('BRD-UNO-R3', 'Uno R3 compatible board', 1, 'devboard', 340, 7, 10,
 'The board most tutorials assume. Fits standard shields.',
 '[["Logic","5 V"],["Supply","7 to 12 V"],["Clock","16 MHz"],["Pins","20 I/O"]]'),
('SEN-DHT22', 'DHT22 temperature and humidity', 2, 'grille', 195, 34, 12,
 'Air temperature and humidity on one data wire. Read it no faster than every two seconds.',
 '[["Supply","3.3 to 5 V"],["Range","-40 to 80 °C"],["Humidity","0 to 100 %"],["Interface","Single wire"]]'),
('SEN-DS18B20-WP', 'DS18B20 waterproof probe, 1 m', 2, 'probe', 90, 58, 20,
 'Steel-tipped probe for soil and liquids. Several can share one data pin.',
 '[["Supply","3 to 5.5 V"],["Range","-55 to 125 °C"],["Accuracy","±0.5 °C"],["Interface","1-Wire"]]'),
('SEN-SOIL-CAP', 'Capacitive soil moisture sensor', 2, 'fork', 75, 4, 15,
 'No exposed metal in the soil, so it lasts longer than resistive forks. Seal the top edge before burying it.',
 '[["Supply","3.3 to 5.5 V"],["Output","Analog"],["Length","98 mm"],["Interface","3 pin"]]'),
('SEN-MQ135', 'MQ-135 air quality module', 2, 'gas', 130, 21, 8,
 'Responds to ammonia, smoke and other gases. Needs a warm-up before readings settle.',
 '[["Supply","5 V"],["Output","Analog and digital"],["Heater","About 150 mA"],["Interface","4 pin"]]'),
('SEN-HCSR04', 'HC-SR04 ultrasonic distance', 2, 'ultrasonic', 85, 0, 10,
 'Measures distance by echo. The echo pin is 5 V, so use a divider with 3.3 V boards.',
 '[["Supply","5 V"],["Range","2 to 400 cm"],["Interface","Trigger and echo"],["Pins","4"]]'),
('RAD-NRF24', 'nRF24L01+ radio module', 3, 'radio', 80, 47, 15,
 'Short-range link between two boards without a router. Add a capacitor across its supply pins.',
 '[["Supply","1.9 to 3.6 V"],["Band","2.4 GHz"],["Interface","SPI"],["Pins","8"]]'),
('RAD-NRF24-PA', 'nRF24L01+ with external antenna', 3, 'antenna', 175, 12, 6,
 'The same radio with an amplifier and antenna for longer distances.',
 '[["Supply","3 to 3.6 V"],["Band","2.4 GHz"],["Interface","SPI"],["Antenna","SMA"]]'),
('RAD-LORA-433', 'LoRa module, 433 MHz', 3, 'radio', 390, 3, 5,
 'Low data rate, long range. For sites the Wi-Fi never reaches.',
 '[["Supply","3.3 V"],["Band","433 MHz"],["Interface","SPI"],["Pins","16"]]'),
('DSP-OLED-096', 'OLED display, 0.96 inch', 4, 'oled', 165, 39, 12,
 'Sharp, bright and only two data wires. Two can share a bus if their addresses differ.',
 '[["Supply","3.3 to 5 V"],["Resolution","128 × 64"],["Interface","I2C"],["Pins","4"]]'),
('DSP-LCD-1602', 'LCD 16 × 2 with I2C backpack', 4, 'lcd', 170, 16, 8,
 'Two lines of sixteen characters, readable in daylight.',
 '[["Supply","5 V"],["Characters","16 × 2"],["Interface","I2C"],["Pins","4"]]'),
('OUT-RLY-1', 'Relay module, 1 channel', 5, 'relay', 65, 52, 15,
 'Switches one load from a logic pin. Mains wiring should be done by a qualified person.',
 '[["Coil","5 V"],["Contacts","10 A at 250 V AC"],["Trigger","Active low"],["Channels","1"]]'),
('OUT-RLY-4', 'Relay module, 4 channel', 5, 'relay4', 210, 14, 8,
 'Four relays with optocouplers on one board, one pin each.',
 '[["Coil","5 V"],["Contacts","10 A at 250 V AC"],["Trigger","Active low"],["Channels","4"]]'),
('OUT-BUZ-5V', 'Active buzzer, 5 V', 5, 'buzzer', 15, 120, 30,
 'Sounds as soon as it has power. No tone code needed.',
 '[["Supply","5 V"],["Current","About 30 mA"],["Diameter","12 mm"],["Pins","2"]]'),
('OUT-SRV-SG90', 'SG90 micro servo', 5, 'servo', 110, 23, 10,
 'Light-duty servo for small arms, flaps and pan mounts.',
 '[["Supply","4.8 to 6 V"],["Travel","180°"],["Weight","9 g"],["Interface","PWM"]]'),
('PWR-LM2596', 'LM2596 adjustable buck converter', 6, 'buck', 70, 31, 10,
 'Steps a higher DC supply down. Set the output with a meter before connecting a board.',
 '[["Input","4 to 35 V"],["Output","1.25 to 30 V"],["Current","2 A continuous"],["Efficiency","Up to 92 %"]]'),
('PWR-5V-3A', 'Power supply, 5 V 3 A', 6, 'adapter', 190, 9, 10,
 'Enough for a board, a screen and a few relays together.',
 '[["Input","100 to 240 V AC"],["Output","5 V, 3 A"],["Plug","5.5 × 2.1 mm"],["Cable","1.2 m"]]'),
('PAS-RES-KIT', 'Resistor kit, 600 pieces', 7, 'resistor', 145, 28, 8,
 'Thirty common values from 10 Ω to 1 MΩ, twenty of each.',
 '[["Power","0.25 W"],["Tolerance","1 %"],["Values","30"],["Pieces","600"]]'),
('PAS-CAP-100U', 'Capacitor, 100 µF 16 V, pack of 10', 7, 'capacitor', 20, 85, 20,
 'Steadies the supply next to radios and servos.',
 '[["Capacitance","100 µF"],["Voltage","16 V"],["Lead spacing","2.5 mm"],["Pack","10"]]'),
('PAS-JMP-40', 'Jumper wires, 40 pieces', 7, 'wire', 45, 63, 20,
 'Female to female, 20 cm. The ribbon peels into single wires.',
 '[["Length","20 cm"],["Ends","Female to female"],["Pitch","2.54 mm"],["Pieces","40"]]'),
('PAS-BRD-830', 'Breadboard, 830 points', 7, 'breadboard', 95, 5, 10,
 'Full-size board with power rails on both sides.',
 '[["Points","830"],["Size","165 × 55 mm"],["Wire","0.3 to 0.8 mm"],["Rails","2 pairs"]]');

insert into public.products (sku, name, category_id, drawing, price_piastres, reorder_level, description, specs)
select sku, name, category_id, drawing, (egp * 100)::int, reorder, description, specs from seed;

-- Opening stock goes through the ledger like every later change.
insert into public.stock_movements (product_id, change, reason, note)
select p.id, s.stock, 'received', 'Opening stock'
from seed s join public.products p using (sku) where s.stock > 0;

drop table seed;
