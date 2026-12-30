#!/usr/bin/env python3
"""Maakt worker/reisdata.json: vliegvelden met lijnvluchten en treinstations, voor worker/reis.js.

Bronnen (eerst zelf downloaden naar een lege map, daarna: python3 -I scripts/reis/maak.py <map>):
  airports.csv  https://davidmegginson.github.io/ourairports-data/airports.csv  (OurAirports, publiek domein)
  stations.csv  https://raw.githubusercontent.com/trainline-eu/stations/master/stations.csv  (Trainline, ODbL: bron noemen)
Een of twee keer per jaar verversen is genoeg.
"""
import csv, json, os, re, sys

MAP = sys.argv[1]
DOEL = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../worker/reisdata.json')

# Naam zoals een Nederlandse gast hem kent. Staat een vliegveld hier niet bij, dan de officiële naam zonder "International Airport".
NAAM = {
    'AGP': 'Málaga', 'GRX': 'Granada', 'GIB': 'Gibraltar', 'XRY': 'Jerez', 'SVQ': 'Sevilla', 'LEI': 'Almería', 'ALC': 'Alicante', 'VLC': 'Valencia', 'RMU': 'Murcia',
    'GRO': 'Girona', 'BCN': 'Barcelona', 'REU': 'Reus', 'PMI': 'Palma de Mallorca', 'IBZ': 'Ibiza', 'MAH': 'Menorca', 'MAD': 'Madrid', 'ZAZ': 'Zaragoza', 'BIO': 'Bilbao', 'SDR': 'Santander',
    'TFS': 'Tenerife Zuid', 'TFN': 'Tenerife Noord', 'LPA': 'Gran Canaria', 'ACE': 'Lanzarote', 'FUE': 'Fuerteventura', 'SPC': 'La Palma', 'FAO': 'Faro', 'LIS': 'Lissabon', 'OPO': 'Porto', 'FNC': 'Madeira',
    'NCE': 'Nice', 'MRS': 'Marseille', 'TLN': 'Toulon-Hyères', 'AVN': 'Avignon', 'MPL': 'Montpellier', 'FNI': 'Nîmes', 'BZR': 'Béziers', 'PGF': 'Perpignan', 'CCF': 'Carcassonne', 'TLS': 'Toulouse',
    'BOD': 'Bordeaux', 'EGC': 'Bergerac', 'BVE': 'Brive', 'LIG': 'Limoges', 'CFE': 'Clermont-Ferrand', 'LYS': 'Lyon', 'GNB': 'Grenoble', 'CMF': 'Chambéry', 'NCY': 'Annecy', 'GVA': 'Genève', 'BES': 'Brest', 'UIP': 'Quimper',
    'RNS': 'Rennes', 'LRT': 'Lorient', 'NTE': 'Nantes', 'LRH': 'La Rochelle', 'PIS': 'Poitiers', 'TUF': 'Tours', 'DNR': 'Dinard', 'CDG': 'Parijs Charles de Gaulle', 'ORY': 'Parijs Orly', 'BVA': 'Parijs Beauvais',
    'AJA': 'Ajaccio', 'BIA': 'Bastia', 'CLY': 'Calvi', 'FSC': 'Figari', 'BIQ': 'Biarritz', 'PUF': 'Pau', 'LDE': 'Lourdes', 'MLH': 'Basel-Mulhouse', 'SXB': 'Straatsburg',
    'AOI': 'Ancona', 'PEG': 'Perugia', 'PSR': 'Pescara', 'RMI': 'Rimini', 'FRL': 'Forlì', 'BLQ': 'Bologna', 'FLR': 'Florence', 'PSA': 'Pisa', 'CIA': 'Rome Ciampino', 'FCO': 'Rome Fiumicino', 'NAP': 'Napels', 'QSR': 'Salerno',
    'GOA': 'Genua', 'CUF': 'Cuneo', 'TRN': 'Turijn', 'MXP': 'Milaan Malpensa', 'LIN': 'Milaan Linate', 'BGY': 'Milaan Bergamo', 'VRN': 'Verona', 'VCE': 'Venetië', 'TSF': 'Venetië Treviso', 'TRS': 'Triëst', 'BZO': 'Bolzano',
    'BRI': 'Bari', 'BDS': 'Brindisi', 'SUF': 'Lamezia Terme', 'CTA': 'Catania', 'PMO': 'Palermo', 'TPS': 'Trapani', 'CIY': 'Comiso', 'CAG': 'Cagliari', 'OLB': 'Olbia', 'AHO': 'Alghero', 'PMF': 'Parma',
    'INN': 'Innsbruck', 'SZG': 'Salzburg', 'MUC': 'München', 'FMM': 'Memmingen', 'KLU': 'Klagenfurt', 'GRZ': 'Graz', 'LNZ': 'Linz', 'VIE': 'Wenen', 'LJU': 'Ljubljana', 'ZRH': 'Zürich', 'BRN': 'Bern', 'ACH': 'St. Gallen-Altenrhein', 'FDH': 'Friedrichshafen',
    'SPU': 'Split', 'ZAD': 'Zadar', 'DBV': 'Dubrovnik', 'PUY': 'Pula', 'RJK': 'Rijeka', 'ZAG': 'Zagreb', 'BWK': 'Brač', 'OMO': 'Mostar', 'TIA': 'Tirana', 'CFU': 'Corfu', 'ATH': 'Athene', 'SKG': 'Thessaloniki', 'HER': 'Heraklion', 'CHQ': 'Chania', 'RHO': 'Rhodos', 'KGS': 'Kos', 'ZTH': 'Zakynthos', 'EFL': 'Kefalonia', 'PVK': 'Preveza',
    'OSL': 'Oslo', 'TRF': 'Oslo Torp', 'KRS': 'Kristiansand', 'SVG': 'Stavanger', 'BGO': 'Bergen', 'GOT': 'Göteborg', 'ARN': 'Stockholm Arlanda', 'CPH': 'Kopenhagen', 'BLL': 'Billund',
    'AMS': 'Amsterdam Schiphol', 'EIN': 'Eindhoven', 'RTM': 'Rotterdam', 'MST': 'Maastricht', 'GRQ': 'Groningen', 'BRU': 'Brussel', 'CRL': 'Charleroi', 'DUS': 'Düsseldorf', 'NRN': 'Weeze', 'CGN': 'Keulen-Bonn', 'LGG': 'Luik',
    'JNB': 'Johannesburg', 'CPT': 'Kaapstad', 'DUR': 'Durban', 'HDS': 'Hoedspruit Eastgate', 'PHW': 'Phalaborwa', 'MQP': 'Kruger Mpumalanga (Nelspruit)',
    'CUR': 'Curaçao', 'AUA': 'Aruba', 'BON': 'Bonaire', 'DPS': 'Bali Denpasar', 'SID': 'Sal', 'BVC': 'Boa Vista', 'RAI': 'Praia', 'PBM': 'Paramaribo',
}
# Alleen zakelijke vluchten, binnenlandse postvluchten of een los vliegtuigje: daar heeft een vakantiegast niets aan.
NIET = {'PRM', 'CAT', 'VRL', 'BGC', 'CBP', 'AUR', 'LPY', 'PGX', 'RDZ', 'DCM', 'LEH', 'EBU', 'CEQ', 'LTT', 'CDT', 'EBA', 'HSK', 'TJM', 'LEN', 'LGU', 'CRV', 'SOM', 'ILD', 'LUG', 'LEU'}
VERVANG = {'Alacant-Terminal': 'Alicante', 'Elx AV': 'Elche AV', 'Elx Parc': 'Elche Parque', 'Gandía': 'Gandia', 'Firenze SM Novella': 'Florence'}
# Geen trein (meer): de lijn Priverno-Terracina ligt stil sinds 2012, in Barbastro stopt alleen de bus.
DICHT = {'Terracina', 'Barbastro'}
# Hier stoppen langeafstandstreinen, ook al geeft de bron dat niet aan.
GROOT = {'Zell am See', 'Kitzbühel'}

def vliegvelden():
    for r in csv.DictReader(open(os.path.join(MAP, 'airports.csv'), encoding='utf-8')):
        code = r['iata_code']
        if r['scheduled_service'] != 'yes' or not code or code in NIET or r['type'] not in ('large_airport', 'medium_airport'):
            continue
        naam = NAAM.get(code) or re.sub(r'\s+', ' ', re.sub(r'\b(International|Airport|airport|Regional|Domestic)\b', '', r['name'])).strip(' ,-–')
        yield [round(float(r['latitude_deg']), 3), round(float(r['longitude_deg']), 3), naam, code, 1 if r['type'][0] == 'l' else 0, r['iso_country']]

VERVOER = ['sncf_id', 'db_id', 'obb_id', 'trenitalia_id', 'renfe_id', 'benerail_id', 'cff_id', 'ntv_id', 'flixbus_id', 'distribusion_id', 'busbud_id', 'westbahn_id', 'entur_id']
TREIN = ['sncf_id', 'renfe_id', 'cercanias_id', 'trenitalia_id', 'obb_id', 'db_id', 'cff_id', 'entur_id']

def stations():
    for r in csv.DictReader(open(os.path.join(MAP, 'stations.csv'), encoding='utf-8'), delimiter=';'):
        n, land = r['name'], r['country']
        if not r['latitude'] or r['is_airport'] == 't' or r['is_city'] == 't' and not r['uic'] or n in DICHT:
            continue
        if land == 'NO':  # Entur: treinstations heten daar "... stasjon"
            if not n.endswith(' stasjon'):
                continue
            n = n[:-8]
        # Een UIC-code betekent spoor. In Frankrijk hebben ook bushaltes van de SNCF er een; die missen de stationscode (TVS).
        elif not r['uic'] or r['is_suggestable'] != 't' or not any(r[k] for k in TREIN) or re.search(r'-(Bus|Barco)\b|\bBus\b|\(Bus', n) or land == 'FR' and not r['sncf_tvs_id']:
            continue
        groot = r['is_main_station'] == 't' or n in GROOT or sum(1 for k in VERVOER if r[k]) >= 6
        yield [round(float(r['latitude']), 3), round(float(r['longitude']), 3), VERVANG.get(n, n), 1 if groot else 0]

uit = {'vliegvelden': sorted(vliegvelden()), 'stations': sorted(stations())}
with open(DOEL, 'w', encoding='utf-8') as f:
    f.write('{"vliegvelden":[\n' + ',\n'.join(json.dumps(x, ensure_ascii=False, separators=(',', ':')) for x in uit['vliegvelden']) + '\n],"stations":[\n'
            + ',\n'.join(json.dumps(x, ensure_ascii=False, separators=(',', ':')) for x in uit['stations']) + '\n]}\n')
print(len(uit['vliegvelden']), 'vliegvelden,', len(uit['stations']), 'stations,', os.path.getsize(DOEL) // 1024, 'kB')
