// Browsable electronics brand index. Listing a name does not claim Herohome stocks it.
export const brandGroups = [
  { id: 'phone', label: 'Telefon və planşet', names: 'Apple|Samsung|Xiaomi|Redmi|POCO|HONOR|Huawei|OPPO|vivo|realme|OnePlus|Google|Motorola|Nokia|Nothing|TECNO|Infinix|ZTE|Sony|ASUS|Blackview|Ulefone|Cubot|TCL|Lenovo|Meizu|Alcatel|Fairphone|HMD|Doogee|Oukitel' },
  { id: 'computer', label: 'Kompüter və ofis', names: 'Apple|ASUS|Acer|HP|Dell|Lenovo|MSI|Microsoft|Razer|Alienware|Gigabyte|LG|Huawei|Samsung|Framework|Chuwi|Dynabook|Fujitsu|VAIO|Intel|AMD|NVIDIA|Corsair|Logitech|Kingston|SanDisk|Western Digital|Seagate|ADATA|Crucial|Transcend|HyperX|BenQ|ViewSonic|Philips|Epson|Canon|Brother|Xerox|Ricoh|Pantum|Lexmark|NEC' },
  { id: 'audio', label: 'TV və audio', names: 'Samsung|LG|Sony|TCL|Hisense|Philips|Panasonic|Sharp|Toshiba|Xiaomi|JBL|Bose|Sennheiser|Marshall|Harman Kardon|Bang & Olufsen|Beats|Soundcore|Skullcandy|Jabra|Audio-Technica|Edifier|Denon|Yamaha|Pioneer|Sonos|Klipsch|Bowers & Wilkins|KEF|Focal|Anker|JVC|AKG|Shure' },
  { id: 'home', label: 'Məişət texnikası', names: 'Bosch|Siemens|Beko|Arçelik|Electrolux|AEG|Miele|Whirlpool|Indesit|Hotpoint|Haier|Hisense|LG|Samsung|Midea|Gree|Daikin|Mitsubishi Electric|Sharp|Panasonic|Toshiba|Dyson|Philips|Tefal|Rowenta|Kärcher|Roborock|Dreame|Ecovacs|iRobot|Shark|Hoover|Gorenje|Vestel|Fakir|Sencor|Ardesto|Candy|Zanussi|Grundig|Simfer|AUX' },
  { id: 'kitchen', label: 'Mətbəx texnikası', names: 'DeLonghi|Braun|Kenwood|KitchenAid|Krups|Nespresso|Sage|Breville|SMEG|Gorenje|Russell Hobbs|Ninja|Ariete|Bialetti|Vestel|Fakir|Sencor|Scarlett|Philips|Tefal|Bosch|Siemens|Moulinex|Bork|WMF|Caso|Kumtel|Luxell' },
  { id: 'gaming', label: 'Oyun və aksesuarlar', names: 'Sony|Nintendo|Microsoft|Razer|Logitech|SteelSeries|HyperX|Corsair|ASUS|MSI|Turtle Beach|8BitDo|GameSir|Thrustmaster|JBL|Anker|Belkin|Baseus|UGREEN|Spigen|ESR|Hama|TP-Link|D-Link|Netgear|Tenda|Ubiquiti|Aqara|Yeelight|Elgato|NZXT|Cooler Master|Redragon|Trust|Rapoo|Glorious|Keychron' },
]

export const brandDirectory = (() => {
  const index = new Map()
  for (const group of brandGroups) {
    for (const name of group.names.split('|')) {
      const key = name.toLocaleLowerCase('az')
      if (!index.has(key)) index.set(key, { name, groups: [] })
      index.get(key).groups.push(group.id)
    }
  }
  return [...index.values()].sort((a, b) => a.name.localeCompare(b.name, 'az'))
})()
