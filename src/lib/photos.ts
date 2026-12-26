export type Photo = { src: string; width: number; height: number; alt: string; note?: string; author: string; license: string; licenseUrl?: string; source: string };

const licenses = {
  "CC BY-SA 4.0": "https://creativecommons.org/licenses/by-sa/4.0",
  "CC BY-SA 3.0": "https://creativecommons.org/licenses/by-sa/3.0",
  "CC BY-SA 2.0": "https://creativecommons.org/licenses/by-sa/2.0",
  CC0: "https://creativecommons.org/publicdomain/zero/1.0/",
  "Public domain": undefined,
};

/** A photo from Wikimedia Commons. `path` is the folder Commons keeps the file in, like "3/31". */
function commons(path: string, file: string, height: number, alt: string, author: string, license: keyof typeof licenses, note?: string): Photo {
  // Commons writes brackets, commas and accents as codes in image addresses.
  const name = encodeURIComponent(file).replace(/[()]/g, (c) => (c === "(" ? "%28" : "%29"));
  return {
    src: `https://thumb.wikimedia.org/wikipedia/commons/thumb/${path}/${name}/960px-${name}`,
    width: 960, height, alt, note, author, license, licenseUrl: licenses[license],
    source: `https://commons.wikimedia.org/wiki/File:${name}`,
  };
}

/** Real photos by part number. A part without one shows its drawing only. `note` says where a photo differs from the part. */
const photos: Record<string, Photo[]> = {
  "BRD-ESP32-38": [commons("3/31", "Esp32_wifi_Bluetooth.jpg", 1280, "Black ESP32 board seen from above", "Rodrigo Padula", "CC BY-SA 4.0")],
  "BRD-ESP32-C3": [commons("9/9c", "ESP32-C3_RISC-V_NodeMCU_board.jpg", 1525, "ESP32-C3 board seen from above", "Popolon", "CC BY-SA 4.0", "A larger ESP32-C3 board. The mini has fewer pins.")],
  "BRD-NANO-328": [commons("9/9b", "Arduino_nano_isometr.jpg", 672, "Green Nano board at an angle", "MakeMagazinDE", "CC BY-SA 4.0")],
  "BRD-UNO-R3": [commons("5/56", "Arduino_Uno_R3_development_board_(1).jpg", 640, "Blue Uno R3 board seen from above", "Suyash Dwivedi", "CC BY-SA 4.0", "An original Arduino Uno R3. Ours is a compatible board.")],
  "SEN-DHT22": [
    commons("0/04", "DHT22-Temperatur-Sensor.jpg", 817, "White DHT22 sensor with four pins", "Ubahnverleih", "CC0"),
    commons("6/61", "AM2302_(DHT22)_digital_temperature_and_humidity_sensor_module.jpg", 640, "DHT22 sensor mounted on a small board", "Suyash Dwivedi", "CC BY-SA 4.0", "The same sensor on a carrier board with three pins."),
  ],
  "SEN-DS18B20-WP": [commons("f/f8", "Sonda_de_Temperatura_Impermeável_DS18B20.png", 1297, "Coiled black cable ending in a steel probe", "Luiz Augusto Souza de Mesquita", "CC0")],
  "SEN-HCSR04": [
    commons("d/dd", "HC_SR04_Ultrasonic_Module.jpg", 640, "Front of the HC-SR04, with its two round transducers", "Suyash Dwivedi", "CC BY-SA 4.0"),
    commons("c/c5", "HC-SR04_ultrasonic_distance_sensor_module_pcb.jpg", 640, "Back of the HC-SR04 board", "Suyash Dwivedi", "CC BY-SA 4.0"),
  ],
  "RAD-NRF24": [commons("0/07", "NRF24l01_Nordic_Semiconductor_radio.JPG", 720, "nRF24L01 module with its antenna track on the board", "Dmcole", "CC BY-SA 3.0")],
  "RAD-NRF24-PA": [commons("c/c6", "NRF24l01-pa-lna-duck.jpg", 792, "nRF24L01 module with a screw-on antenna", "Dmcole", "CC BY-SA 3.0")],
  "RAD-LORA-433": [commons("0/05", "Ra-02.png", 577, "Ra-02 LoRa module with a cable and antenna", "VamosSandor", "CC BY-SA 4.0", "Shown with an antenna, which is not included.")],
  "DSP-LCD-1602": [
    commons("1/12", "16x2_Character_LCD_Display.jpg", 640, "Green 16 by 2 display showing text", "oomlout", "CC BY-SA 2.0", "Shown without the I2C backpack."),
    commons("3/31", "16x2_LCD_Display.jpg", 640, "16 by 2 display, switched off", "oomlout", "CC BY-SA 2.0", "Shown with a trimmer that is not included, and without the I2C backpack."),
  ],
  "OUT-RLY-1": [commons("5/56", "SRD-05VDC-SL-C_5V_one-channel_relay_module.jpg", 640, "Relay module with a blue relay and three screw terminals", "Suyash Dwivedi", "CC BY-SA 4.0")],
  "OUT-SRV-SG90": [commons("4/4d", "Tower_Pro_SG90_micro_servo_motor.jpg", 640, "Blue micro servo with its three-wire cable", "Suyash Dwivedi", "CC BY-SA 4.0")],
  "PWR-LM2596": [commons("6/66", "LM2596_buck_converter_module,_MP1584_buck_converter_module,_and_SDB628_boost_converter_module.jpg", 700, "Three small voltage converter boards", "Matthew Berardi", "CC BY-SA 4.0", "The LM2596 is the large board at the top.")],
  "PWR-5V-3A": [commons("7/7f", "Wall-Wart-AC-Adapter.jpg", 431, "Black wall adapter with a coiled cable", "Evan-Amos", "Public domain", "A similar adapter. The wall plug may differ.")],
  "PAS-RES-KIT": [commons("7/75", "Electronic-Axial-Lead-Resistors-Array.jpg", 672, "Six resistors with different color bands", "Evan-Amos", "Public domain", "Six examples. The kit has 600 pieces.")],
  "PAS-CAP-100U": [commons("f/f6", "Electrolytic_capacitors-P1090328.JPG", 559, "Electrolytic capacitors in many sizes", "Elcap", "CC0", "A range of electrolytic capacitors, not only this value.")],
  "PAS-JMP-40": [commons("9/9d", "FF_Jumper_Wires.jpg", 640, "Bundle of colored female to female jumper wires", "oomlout", "CC BY-SA 2.0", "Similar wires in a longer length.")],
  "PAS-BRD-830": [commons("1/19", "Electronics-White-Breadboard.jpg", 571, "White breadboard with red and blue power rails", "Evan-Amos", "Public domain")],
};

export const photosOf = (sku: string) => photos[sku] ?? [];
