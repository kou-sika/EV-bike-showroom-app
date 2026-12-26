// type -> brand -> models. Taken from Indian listings in 2026; check against your own price list.
export const CATALOG = {
  scooter: {
    'Ather': ['450X', '450S', '450 Apex', 'Rizta'],
    'Ola Electric': ['S1 Pro', 'S1 X', 'S1 Air'],
    'TVS': ['iQube', 'iQube ST'],
    'Bajaj': ['Chetak', 'Chetak C25', 'Chetak C30', 'Chetak C35'],
    'Hero Vida': ['V1', 'V2', 'VX2', 'VX2 Plus'],
    'Ampere': ['Magnus EX', 'Magnus Neo', 'Zeal EX'],
    'Honda': ['Activa e', 'QC1'],
    'Suzuki': ['e-Access'],
    'Simple Energy': ['One', 'Ultra'],
    'River': ['Indie'],
    'Bounce': ['Infinity E1'],
    'Komaki': ['X One'],
  },
  motorbike: {
  'Ultraviolette': ['F77', 'F77 Mach 2'],
  'Revolt': ['RV400', 'RV1', 'RV1+'],
  'Ola Electric': ['Roadster X', 'Roadster X+', 'Roadster', 'Roadster Pro'],
  'Oben': ['Rorr', 'Rorr EZ'],
  'Tork': ['Kratos', 'Kratos R'],
  'Matter': ['Aera 5000', 'Aera 5000+'],
  'Hop Electric': ['Oxo', 'Oxo X'],
  'Orxa': ['Mantis'],
  'Raptee': ['T30'],
},
  'e-cycle': {
    'EMotorad': ['X1', 'X2', 'Dope', 'Legend O7', 'T-Rex Air', 'Doodle Pro', 'Ranger', 'Viper', 'ST-X'],
    'Hero Lectro': ['Y3', 'H5', 'H5 Plus', 'C5X', 'C6', 'WINN'],
    'Hercules': ['Hardstyle', 'Hardstyle Pro', 'Hardstyle FX', 'Rogue', 'Yuvolt', 'Yuvolt Sr', 'Brute', 'Shurveer'],
    'Aoki': ['Cadence GL'],
    'Voltebyk': ['Hybrid 7.8Ah', 'Hybrid 13Ah'],
  },
  moped: {
    'Kinetic Green': ['E Luna'],
    'Komaki': ['XGT CAT 2.0'],
    'Motovolt': ['Urbn'],
    'Avon': ['E Scoot 504'],
    'Zelio': ['Little Gracy'],
    'Hero Electric': ['Atria'],
    'Ampere': ['V48'],
  },
  cargo: {
    'Zelio': ['Logix'],
    'Komaki': ['XR1', 'XGT CAT 2.0'],
    'Green EV': ['Loader'],
    'Okinawa': ['Dual 100'],
    'VIKE': ['CB01'],
    'HCD India': ['NPS Cargo'],
  },
};
export const brandsFor = (type) => Object.keys(CATALOG[type] || {});
export const modelsFor = (type, brand) => CATALOG[type]?.[brand] || [];